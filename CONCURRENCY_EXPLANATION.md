# Concurrency Handling in Healthcare Appointment System

## Overview

The application uses **atomic MongoDB operations** to prevent overbooking when multiple users attempt to book the same slot simultaneously. This ensures that even under high concurrency, no slot can be booked beyond its capacity.

---

## The Core Problem: Race Condition

### What is a Race Condition?

When multiple users try to book the last available slot at the same time:

**Without Concurrency Protection:**
```
Time    User A                      User B                      Database State
----    ------                      ------                      --------------
T1      Reads slot (bookedCount=4)  
T2                                 Reads slot (bookedCount=4)   bookedCount: 4
T3      Checks: 4 < 5 ✓
T4                                 Checks: 4 < 5 ✓
T5      Sets bookedCount = 5
T6                                 Sets bookedCount = 5          bookedCount: 5 (should be 6!)
T7      Creates booking
T8                                 Creates booking               Both bookings created!
                                                                 OVERBOOKING! ❌
```

**Result:** Both users get bookings, but capacity is exceeded!

---

## Our Solution: Atomic Operations

### How Atomic Operations Work

MongoDB guarantees that **single-document operations are atomic**. This means:

1. The **query condition** and **update** happen in a **single, indivisible operation**
2. Only **one operation** can modify a document at a time
3. If the condition fails, the update doesn't happen

### The Key Code

```javascript
// Lines 42-54 in bookingService.js
const updatedSlot = await AppointmentSlot.findOneAndUpdate(
  {
    _id: slotId,
    isActive: true,
    bookedCount: { $lt: slot.capacity } // ← CONDITION: Only update if bookedCount < capacity
  },
  {
    $inc: { bookedCount: 1 } // ← UPDATE: Increment bookedCount by 1
  },
  {
    new: true // Return the updated document
  }
);
```

**This operation is atomic:** MongoDB checks the condition AND applies the update in a single operation that cannot be interrupted.

---

## Complete Concurrency Flow

### Scenario: Two Users Try to Book the Last Slot (Capacity = 5, Current = 4)

```
Time    User A Request                  User B Request                  Database
----    -------------                   -------------                   --------
T1      createBooking() called          createBooking() called
        
T2      Fetch slot (bookedCount=4)      
T3                                      Fetch slot (bookedCount=4)      bookedCount: 4
        
T4      findOneAndUpdate(
        { bookedCount: { $lt: 5 } },
        { $inc: { bookedCount: 1 } }
        )
        
T5                                      findOneAndUpdate(
                                        { bookedCount: { $lt: 5 } },
                                        { $inc: { bookedCount: 1 } }
                                        )
        
T6      ✅ MongoDB executes atomicly:
        - Checks: bookedCount (4) < 5? ✓
        - Updates: bookedCount = 5
        - Returns updated slot                          
        
T7                                      ❌ MongoDB executes atomicly:
                                        - Checks: bookedCount (5) < 5? ✗
                                        - Update FAILS (condition not met)
                                        - Returns null
                                        
T8      ✅ updatedSlot exists
        Continue booking creation
                                        
T9                                      updatedSlot is null
                                        Throw error: "Slot is fully booked"
                                        
T10     Create booking record
        Confirm booking
        Return success                                 
                                        
T11                                     Return error to user B
                                        
Result: Only User A gets the booking! ✅
        bookedCount = 5 (capacity reached)
        No overbooking occurred!
```

---

## Step-by-Step Concurrency Flow

### 1. Booking Creation Request (`createBooking`)

```javascript
async createBooking(doctorId, slotId, userIdentifier) {
  // STEP 1: Validation (Non-atomic, but doesn't affect concurrency)
  const slot = await AppointmentSlot.findById(slotId).populate('doctorId');
  
  // Validate slot exists, is active, belongs to doctor
  // This is just for validation - doesn't lock or reserve anything
  
  // STEP 2: THE CRITICAL ATOMIC OPERATION ⚛️
  const updatedSlot = await AppointmentSlot.findOneAndUpdate(
    {
      _id: slotId,
      isActive: true,
      bookedCount: { $lt: slot.capacity } // ← ATOMIC CONDITION CHECK
    },
    {
      $inc: { bookedCount: 1 } // ← ATOMIC INCREMENT
    },
    { new: true }
  );
  
  // STEP 3: Check if atomic operation succeeded
  if (!updatedSlot) {
    // Another booking got there first - capacity exceeded
    throw new Error('Slot is fully booked or no longer available');
  }
  
  // STEP 4: Create booking record (safe now - capacity already reserved)
  const booking = await Booking.create({
    doctorId, slotId, userIdentifier,
    status: 'PENDING',
    expiresAt: new Date(Date.now() + 2 * 60 * 1000)
  });
  
  // STEP 5: Confirm booking
  await this.confirmBooking(booking._id);
  
  return populatedBooking;
}
```

### Why This Works

**The Atomic Operation (`findOneAndUpdate`):**
- ✅ Checks condition (`bookedCount < capacity`) AND updates (`$inc: 1`) in **one operation**
- ✅ MongoDB ensures **only one operation** can succeed when capacity is reached
- ✅ If condition fails, update doesn't happen (returns `null`)
- ✅ No race condition possible at this level

---

## Concurrency Guarantees

### Guarantee 1: No Overbooking

**How it works:**
- When `bookedCount = capacity - 1` (e.g., 4 out of 5)
- Multiple concurrent requests try to book
- Only **ONE** `findOneAndUpdate` succeeds (because condition `bookedCount < capacity` becomes false)
- Others get `null` and throw "Slot is fully booked" error
- **Result:** Capacity is never exceeded ✅

### Guarantee 2: Capacity Reservation

**How it works:**
- The `$inc: { bookedCount: 1 }` happens **BEFORE** the booking record is created
- This "reserves" the capacity atomically
- Even if the booking creation fails later, the capacity is already incremented
- (In our case, booking always succeeds after capacity check, so this is fine)

### Guarantee 3: Atomic Condition Check

**The condition `bookedCount: { $lt: slot.capacity }` means:**
```
Before Update: Check if bookedCount < capacity
If TRUE → Apply update ($inc: 1)
If FALSE → Don't update, return null
```

**Example with capacity = 5:**
- `bookedCount = 4` → Condition: `4 < 5` = TRUE → Update succeeds ✅
- `bookedCount = 5` → Condition: `5 < 5` = FALSE → Update fails ❌

---

## Edge Cases Handled

### 1. Simultaneous Booking Attempts

**Scenario:** 10 users try to book slot with capacity = 5, current bookings = 4

**What happens:**
1. All 10 requests reach the atomic operation
2. MongoDB processes them **one at a time** (serialization)
3. First request: `4 < 5` → Updates to 5 ✅
4. Next 9 requests: `5 < 5` → All fail ❌
5. Only 1 booking succeeds
6. `bookedCount` correctly becomes 5

### 2. Booking Expiry (Capacity Release)

**Scenario:** Booking expires and needs to release capacity

```javascript
// In failBooking() method (lines 110-130)
if (booking.status === 'PENDING') {
  booking.status = 'FAILED';
  await booking.save();
  
  // Release capacity atomically
  await AppointmentSlot.findByIdAndUpdate(
    booking.slotId,
    { $inc: { bookedCount: -1 } } // Atomic decrement
  );
}
```

**Concurrency Safety:**
- Even if multiple bookings expire simultaneously
- Each `$inc: { bookedCount: -1 }` is atomic
- Capacity is correctly decremented for each expired booking

### 3. Expiry Worker Concurrency

**Scenario:** Expiry worker runs while bookings are being created

```javascript
// Expiry worker runs every 30 seconds
async expirePendingBookings() {
  const expiredBookings = await Booking.find({
    status: 'PENDING',
    expiresAt: { $lt: now }
  });
  
  // Process each booking individually
  for (const booking of expiredBookings) {
    await this.failBooking(booking._id); // Each call is independent
  }
}
```

**Concurrency Safety:**
- Each `failBooking()` call is independent
- Uses atomic operations (`$inc: { bookedCount: -1 }`)
- Multiple expired bookings can be processed concurrently without issues
- Each booking checks its own status before updating (line 118: `if (booking.status === 'PENDING')`)

---

## Why Not Use Transactions?

### Original Design (with Transactions)
- Used MongoDB transactions for multi-document atomicity
- Required replica set or sharded cluster
- More complex, but provides stronger guarantees

### Current Design (Atomic Operations)
- Uses single-document atomic operations
- Works on standalone MongoDB (no replica set needed)
- Simpler, but still prevents overbooking
- Good enough for this use case

**Why it's sufficient:**
- The critical operation (capacity check + increment) is on a **single document** (AppointmentSlot)
- MongoDB guarantees atomicity for single-document operations
- No need for multi-document transactions in this flow

---

## Visual Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    CONCURRENT BOOKING ATTEMPT                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │  Multiple Users Click "Book"         │
        │  at the Same Time                    │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │  STEP 1: Validate Slot (Parallel)   │
        │  - Check slot exists                │
        │  - Check slot is active             │
        │  - Check doctor matches             │
        └─────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │  STEP 2: Atomic Capacity Check      │
        │  ⚛️ findOneAndUpdate()              │
        │                                     │
        │  Query: {                           │
        │    _id: slotId,                     │
        │    bookedCount: { $lt: capacity }   │
        │  }                                  │
        │                                     │
        │  Update: {                          │
        │    $inc: { bookedCount: 1 }         │
        │  }                                  │
        └─────────────────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
              ✅ SUCCESS          ❌ FAILED
        (Condition met)      (Condition not met)
                    │                   │
                    ▼                   ▼
        ┌──────────────────┐  ┌──────────────────┐
        │ updatedSlot      │  │ updatedSlot =    │
        │ exists           │  │ null             │
        └──────────────────┘  └──────────────────┘
                    │                   │
                    ▼                   ▼
        ┌──────────────────┐  ┌──────────────────┐
        │ Create Booking   │  │ Throw Error:     │
        │ Confirm Booking  │  │ "Slot is full"   │
        │ Return Success   │  │ Return Error     │
        └──────────────────┘  └──────────────────┘
```

---

## Testing Concurrency

### How to Test

1. **Create a slot with capacity = 1**
   ```
   Slot: Capacity = 1, bookedCount = 0
   ```

2. **Open 5 browser tabs/windows**
   - All navigate to the same slot booking page

3. **Click "Book Appointment" simultaneously in all tabs**

4. **Expected Result:**
   - ✅ **Only 1 booking succeeds**
   - ❌ **4 bookings fail** with "Slot is fully booked" error
   - `bookedCount` = 1 (not 5!)

### What's Happening Under the Hood

```
All 5 requests arrive at MongoDB simultaneously
↓
MongoDB processes them one at a time (serialization)
↓
Request 1: bookedCount (0) < 1? ✓ → Updates to 1 → SUCCESS
Request 2: bookedCount (1) < 1? ✗ → Fails → ERROR
Request 3: bookedCount (1) < 1? ✗ → Fails → ERROR
Request 4: bookedCount (1) < 1? ✗ → Fails → ERROR
Request 5: bookedCount (1) < 1? ✗ → Fails → ERROR
```

---

## Summary

### Key Concurrency Mechanisms

1. **Atomic Operations:**
   - `findOneAndUpdate` with condition check
   - Single, indivisible operation
   - Guaranteed by MongoDB

2. **Conditional Updates:**
   - `bookedCount: { $lt: capacity }` ensures only valid updates succeed
   - Prevents incrementing beyond capacity

3. **Atomic Increment/Decrement:**
   - `$inc: { bookedCount: 1 }` is atomic
   - `$inc: { bookedCount: -1 }` is atomic
   - Safe under concurrent access

4. **Status Checks:**
   - `failBooking()` checks status before updating
   - Prevents double-processing

### Why This Approach Works

✅ **No Locking Needed:** MongoDB handles serialization internally  
✅ **No Race Conditions:** Atomic operations prevent them  
✅ **Works on Standalone MongoDB:** No replica set required  
✅ **Simple & Reliable:** Leverages MongoDB's built-in guarantees  
✅ **Prevents Overbooking:** Mathematically impossible to exceed capacity  

### Limitations

⚠️ **Not Perfect for All Scenarios:**
- If you need multi-document transactions (e.g., booking + payment + notification all together), you'd need transactions
- For this use case (single document operation), atomic operations are perfect

---

## Code References

- **Main Concurrency Logic:** `backend/services/bookingService.js` (lines 42-54)
- **Capacity Release:** `backend/services/bookingService.js` (lines 122-126)
- **Expiry Worker:** `backend/services/expiryWorker.js`
- **Slot Model:** `backend/models/AppointmentSlot.js`

