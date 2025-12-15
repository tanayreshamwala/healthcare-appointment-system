import bookingService from './bookingService.js';

/**
 * Background worker that periodically expires PENDING bookings
 * Runs every 30 seconds to check for bookings that have expired
 * 
 * EXPIRY LOGIC:
 * - Any booking in PENDING state for more than 2 minutes is automatically marked as FAILED
 * - Slot capacity is released when booking expires
 */
class ExpiryWorker {
  constructor() {
    this.intervalId = null;
    this.intervalMs = 30000; // Run every 30 seconds
    this.isRunning = false;
  }

  /**
   * Starts the expiry worker
   */
  start() {
    if (this.isRunning) {
      console.log('Expiry worker is already running');
      return;
    }

    console.log('Starting booking expiry worker...');
    this.isRunning = true;

    // Run immediately on start
    this.processExpiredBookings();

    // Then run periodically
    this.intervalId = setInterval(() => {
      this.processExpiredBookings();
    }, this.intervalMs);
  }

  /**
   * Stops the expiry worker
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.isRunning = false;
      console.log('Booking expiry worker stopped');
    }
  }

  /**
   * Processes expired bookings
   */
  async processExpiredBookings() {
    try {
      const results = await bookingService.expirePendingBookings();
      
      if (results.length > 0) {
        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;
        console.log(`Expiry worker: Processed ${results.length} bookings (${successful} expired, ${failed} errors)`);
      }
    } catch (error) {
      console.error('Error in expiry worker:', error);
    }
  }
}

export default new ExpiryWorker();

