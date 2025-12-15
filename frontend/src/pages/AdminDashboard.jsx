import { useState, useEffect, useRef } from 'react'
import {
  Box,
  Heading,
  Button,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  useToast,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Grid,
  Text,
  Select,
  Divider,
  SimpleGrid,
  Badge,
  Collapse,
  Spinner,
  AlertDialog,
  AlertDialogBody,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogOverlay,
  useDisclosure,
  IconButton
} from '@chakra-ui/react'
import { DeleteIcon, ChevronDownIcon, ChevronRightIcon } from '@chakra-ui/icons'
import Layout from '../components/Layout.jsx'
import { useData } from '../contexts/DataContext.jsx'

const AdminDashboard = () => {
  const toast = useToast()
  const {
    doctors,
    slots,
    loading,
    error,
    fetchAdminDoctors,
    fetchAdminSlots,
    createDoctor,
    createSlot,
    deleteSlot,
    fetchBookingsByDoctor
  } = useData()

  const [doctorForm, setDoctorForm] = useState({ name: '', specialization: '' })
  const [slotForm, setSlotForm] = useState({
    doctorId: '',
    startTime: '',
    endTime: '',
    capacity: '1'
  })
  const [expandedDoctor, setExpandedDoctor] = useState(null)
  const [doctorBookings, setDoctorBookings] = useState({})
  const [loadingBookings, setLoadingBookings] = useState({})
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [slotToDelete, setSlotToDelete] = useState(null)
  const cancelRef = useRef()

  useEffect(() => {
    fetchAdminDoctors()
    fetchAdminSlots()
  }, [])

  const handleCreateDoctor = async (e) => {
    e.preventDefault()
    try {
      await createDoctor(doctorForm)
      toast({
        title: 'Doctor created',
        description: 'Doctor has been successfully created.',
        status: 'success',
        duration: 3000,
        isClosable: true
      })
      setDoctorForm({ name: '', specialization: '' })
      fetchAdminDoctors()
    } catch (err) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to create doctor',
        status: 'error',
        duration: 5000,
        isClosable: true
      })
    }
  }

  const handleCreateSlot = async (e) => {
    e.preventDefault()
    try {
      await createSlot({
        ...slotForm,
        capacity: parseInt(slotForm.capacity)
      })
      toast({
        title: 'Slot created',
        description: 'Appointment slot has been successfully created.',
        status: 'success',
        duration: 3000,
        isClosable: true
      })
      setSlotForm({
        doctorId: '',
        startTime: '',
        endTime: '',
        capacity: '1'
      })
      fetchAdminSlots()
    } catch (err) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to create slot',
        status: 'error',
        duration: 5000,
        isClosable: true
      })
    }
  }

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const handleDoctorClick = async (doctorId) => {
    if (expandedDoctor === doctorId) {
      // Collapse if already expanded
      setExpandedDoctor(null)
    } else {
      // Expand and fetch bookings if not already loaded
      setExpandedDoctor(doctorId)
      
      if (!doctorBookings[doctorId]) {
        setLoadingBookings(prev => ({ ...prev, [doctorId]: true }))
        try {
          const bookings = await fetchBookingsByDoctor(doctorId)
          setDoctorBookings(prev => ({ ...prev, [doctorId]: bookings }))
        } catch (err) {
          toast({
            title: 'Error',
            description: 'Failed to load bookings',
            status: 'error',
            duration: 3000,
            isClosable: true
          })
        } finally {
          setLoadingBookings(prev => ({ ...prev, [doctorId]: false }))
        }
      }
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge colorScheme="green">CONFIRMED</Badge>
      case 'PENDING':
        return <Badge colorScheme="yellow">PENDING</Badge>
      case 'FAILED':
        return <Badge colorScheme="red">FAILED</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const allSlots = slots.all || []

  const handleDeleteSlot = (slot) => {
    setSlotToDelete(slot)
    onOpen()
  }

  const confirmDeleteSlot = async () => {
    if (!slotToDelete) return

    try {
      await deleteSlot(slotToDelete._id)
      toast({
        title: 'Slot deleted',
        description: `Slot and all associated bookings (${slotToDelete.bookedCount || 0}) have been deleted successfully.`,
        status: 'success',
        duration: 5000,
        isClosable: true
      })
      fetchAdminSlots()
      setSlotToDelete(null)
      onClose()
    } catch (err) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to delete slot',
        status: 'error',
        duration: 5000,
        isClosable: true
      })
    }
  }

  return (
    <Layout title="Admin Dashboard">
      <Tabs>
        <TabList>
          <Tab>Create Doctor</Tab>
          <Tab>Create Slot</Tab>
          <Tab>View Doctors</Tab>
          <Tab>View Slots</Tab>
        </TabList>

        <TabPanels>
          {/* Create Doctor Tab */}
          <TabPanel>
            <Box maxW="md" mx="auto" mt={6}>
              <Box bg="white" p={6} borderRadius="lg" boxShadow="md">
                <Heading size="md" mb={4}>
                  Create New Doctor
                </Heading>
                <form onSubmit={handleCreateDoctor}>
                  <VStack spacing={4}>
                    <FormControl isRequired>
                      <FormLabel>Doctor Name</FormLabel>
                      <Input
                        value={doctorForm.name}
                        onChange={(e) =>
                          setDoctorForm({ ...doctorForm, name: e.target.value })
                        }
                        placeholder="Enter doctor name"
                      />
                    </FormControl>
                    <FormControl>
                      <FormLabel>Specialization</FormLabel>
                      <Input
                        value={doctorForm.specialization}
                        onChange={(e) =>
                          setDoctorForm({
                            ...doctorForm,
                            specialization: e.target.value
                          })
                        }
                        placeholder="Enter specialization (optional)"
                      />
                    </FormControl>
                    <Button
                      type="submit"
                      colorScheme="blue"
                      w="full"
                      isLoading={loading}
                    >
                      Create Doctor
                    </Button>
                  </VStack>
                </form>
              </Box>
            </Box>
          </TabPanel>

          {/* Create Slot Tab */}
          <TabPanel>
            <Box maxW="md" mx="auto" mt={6}>
              <Box bg="white" p={6} borderRadius="lg" boxShadow="md">
                <Heading size="md" mb={4}>
                  Create Appointment Slot
                </Heading>
                <form onSubmit={handleCreateSlot}>
                  <VStack spacing={4}>
                    <FormControl isRequired>
                      <FormLabel>Doctor</FormLabel>
                      <Select
                        value={slotForm.doctorId}
                        onChange={(e) =>
                          setSlotForm({ ...slotForm, doctorId: e.target.value })
                        }
                        placeholder="Select a doctor"
                      >
                        {doctors.map((doctor) => (
                          <option key={doctor._id} value={doctor._id}>
                            {doctor.name}
                            {doctor.specialization && ` - ${doctor.specialization}`}
                          </option>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel>Start Time</FormLabel>
                      <Input
                        type="datetime-local"
                        value={slotForm.startTime}
                        onChange={(e) =>
                          setSlotForm({
                            ...slotForm,
                            startTime: e.target.value
                          })
                        }
                      />
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel>End Time</FormLabel>
                      <Input
                        type="datetime-local"
                        value={slotForm.endTime}
                        onChange={(e) =>
                          setSlotForm({
                            ...slotForm,
                            endTime: e.target.value
                          })
                        }
                      />
                    </FormControl>
                    <FormControl isRequired>
                      <FormLabel>Capacity</FormLabel>
                      <Input
                        type="number"
                        min="1"
                        value={slotForm.capacity}
                        onChange={(e) =>
                          setSlotForm({
                            ...slotForm,
                            capacity: e.target.value
                          })
                        }
                      />
                    </FormControl>
                    <Button
                      type="submit"
                      colorScheme="blue"
                      w="full"
                      isLoading={loading}
                    >
                      Create Slot
                    </Button>
                  </VStack>
                </form>
              </Box>
            </Box>
          </TabPanel>

          {/* View Doctors Tab */}
          <TabPanel>
            <Box bg="white" p={6} borderRadius="lg" boxShadow="md" mt={6}>
              <Heading size="md" mb={4}>
                All Doctors
              </Heading>
              {loading ? (
                <Text>Loading...</Text>
              ) : doctors.length === 0 ? (
                <Text color="gray.500">No doctors found. Create one to get started.</Text>
              ) : (
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th width="30px"></Th>
                      <Th>Name</Th>
                      <Th>Specialization</Th>
                      <Th>Created At</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {doctors.map((doctor) => {
                      const isExpanded = expandedDoctor === doctor._id
                      const bookings = doctorBookings[doctor._id] || []
                      const isLoading = loadingBookings[doctor._id]
                      
                      return (
                        <>
                          <Tr
                            key={doctor._id}
                            cursor="pointer"
                            _hover={{ bg: 'gray.50' }}
                            onClick={() => handleDoctorClick(doctor._id)}
                          >
                            <Td>
                              {isExpanded ? (
                                <ChevronDownIcon />
                              ) : (
                                <ChevronRightIcon />
                              )}
                            </Td>
                            <Td fontWeight="semibold">{doctor.name}</Td>
                            <Td>{doctor.specialization || '-'}</Td>
                            <Td>{formatDateTime(doctor.createdAt)}</Td>
                          </Tr>
                          <Tr>
                            <Td colSpan={4} p={0}>
                              <Collapse in={isExpanded} animateOpacity>
                                <Box p={4} bg="gray.50" borderLeft="4px solid" borderColor="blue.500">
                                  <Heading size="sm" mb={3}>
                                    Patient Bookings
                                  </Heading>
                                  {isLoading ? (
                                    <Box textAlign="center" py={4}>
                                      <Spinner size="sm" />
                                      <Text mt={2} fontSize="sm" color="gray.600">
                                        Loading bookings...
                                      </Text>
                                    </Box>
                                  ) : bookings.length === 0 ? (
                                    <Text color="gray.500" fontSize="sm">
                                      No bookings found for this doctor.
                                    </Text>
                                  ) : (
                                    <Table variant="simple" size="sm">
                                      <Thead>
                                        <Tr>
                                          <Th>Patient Name</Th>
                                          <Th>Slot Start Time</Th>
                                          <Th>Slot End Time</Th>
                                          <Th>Status</Th>
                                          <Th>Booking Date</Th>
                                        </Tr>
                                      </Thead>
                                      <Tbody>
                                        {bookings.map((booking) => (
                                          <Tr key={booking._id}>
                                            <Td fontWeight="medium">
                                              {booking.userIdentifier}
                                            </Td>
                                            <Td>
                                              {booking.slotId
                                                ? formatDateTime(booking.slotId.startTime)
                                                : '-'}
                                            </Td>
                                            <Td>
                                              {booking.slotId
                                                ? formatDateTime(booking.slotId.endTime)
                                                : '-'}
                                            </Td>
                                            <Td>{getStatusBadge(booking.status)}</Td>
                                            <Td fontSize="sm">
                                              {formatDateTime(booking.createdAt)}
                                            </Td>
                                          </Tr>
                                        ))}
                                      </Tbody>
                                    </Table>
                                  )}
                                </Box>
                              </Collapse>
                            </Td>
                          </Tr>
                        </>
                      )
                    })}
                  </Tbody>
                </Table>
              )}
            </Box>
          </TabPanel>

          {/* View Slots Tab */}
          <TabPanel>
            <Box bg="white" p={6} borderRadius="lg" boxShadow="md" mt={6}>
              <Heading size="md" mb={4}>
                All Appointment Slots
              </Heading>
              {loading ? (
                <Text>Loading...</Text>
              ) : allSlots.length === 0 ? (
                <Text color="gray.500">No slots found. Create one to get started.</Text>
              ) : (
                <Table variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Doctor</Th>
                      <Th>Start Time</Th>
                      <Th>End Time</Th>
                      <Th>Capacity</Th>
                      <Th>Booked</Th>
                      <Th>Status</Th>
                      <Th>Actions</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {allSlots.map((slot) => (
                      <Tr key={slot._id}>
                        <Td>
                          {slot.doctorId?.name || 'Unknown'}
                          {slot.doctorId?.specialization && (
                            <Text fontSize="sm" color="gray.500">
                              {slot.doctorId.specialization}
                            </Text>
                          )}
                        </Td>
                        <Td>{formatDateTime(slot.startTime)}</Td>
                        <Td>{formatDateTime(slot.endTime)}</Td>
                        <Td>{slot.capacity}</Td>
                        <Td>{slot.bookedCount}</Td>
                        <Td>
                          {slot.isActive ? (
                            <Text color="green.600" fontWeight="semibold">
                              Active
                            </Text>
                          ) : (
                            <Text color="gray.500">Inactive</Text>
                          )}
                        </Td>
                        <Td>
                          <IconButton
                            icon={<DeleteIcon />}
                            colorScheme="red"
                            size="sm"
                            aria-label="Delete slot"
                            onClick={() => handleDeleteSlot(slot)}
                          />
                        </Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              )}
            </Box>

            {/* Delete Confirmation Dialog */}
            <AlertDialog
              isOpen={isOpen}
              leastDestructiveRef={cancelRef}
              onClose={onClose}
            >
              <AlertDialogOverlay>
                <AlertDialogContent>
                  <AlertDialogHeader fontSize="lg" fontWeight="bold">
                    Delete Appointment Slot
                  </AlertDialogHeader>

                  <AlertDialogBody>
                    {slotToDelete && (
                      <>
                        Are you sure you want to delete this appointment slot?
                        <Box mt={3} p={3} bg="red.50" borderRadius="md">
                          <Text fontWeight="semibold">
                            {slotToDelete.doctorId?.name || 'Unknown Doctor'}
                          </Text>
                          <Text fontSize="sm" mt={1}>
                            {formatDateTime(slotToDelete.startTime)} - {formatDateTime(slotToDelete.endTime)}
                          </Text>
                          <Text fontSize="sm" mt={2} color="red.600">
                            This will permanently delete the slot and <strong>all {slotToDelete.bookedCount || 0} associated bookings</strong>.
                            This action cannot be undone.
                          </Text>
                        </Box>
                      </>
                    )}
                  </AlertDialogBody>

                  <AlertDialogFooter>
                    <Button ref={cancelRef} onClick={onClose}>
                      Cancel
                    </Button>
                    <Button
                      colorScheme="red"
                      onClick={confirmDeleteSlot}
                      ml={3}
                      isLoading={loading}
                    >
                      Delete
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialogOverlay>
            </AlertDialog>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Layout>
  )
}

export default AdminDashboard

