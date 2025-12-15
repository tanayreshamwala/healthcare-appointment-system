import { Box, Text, Badge, VStack, HStack, Button } from '@chakra-ui/react'
import { useNavigate } from 'react-router-dom'

const SlotCard = ({ slot, doctorId, isSelected, onSelect }) => {
  const navigate = useNavigate()
  
  const startTime = new Date(slot.startTime)
  const endTime = new Date(slot.endTime)
  const isAvailable = slot.isActive && slot.bookedCount < slot.capacity
  const isFull = slot.bookedCount >= slot.capacity

  const formatTime = (date) => {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  const handleBook = (e) => {
    e.stopPropagation()
    if (isAvailable) {
      navigate(`/booking/${slot._id}`)
    }
  }

  return (
    <Box
      p={4}
      borderWidth="2px"
      borderRadius="lg"
      bg={isSelected ? 'blue.50' : isFull ? 'gray.100' : 'white'}
      borderColor={
        isSelected ? 'blue.500' : isFull ? 'gray.300' : isAvailable ? 'green.300' : 'gray.300'
      }
      cursor={isAvailable ? 'pointer' : 'not-allowed'}
      transition="all 0.2s"
      _hover={
        isAvailable
          ? {
              borderColor: 'blue.400',
              boxShadow: 'md',
              transform: 'translateY(-2px)'
            }
          : {}
      }
      onClick={() => isAvailable && onSelect && onSelect()}
    >
      <VStack align="stretch" spacing={3}>
        <HStack justify="space-between">
          <VStack align="start" spacing={1}>
            <Text fontSize="md" fontWeight="semibold">
              {formatTime(startTime)}
            </Text>
            <Text fontSize="sm" color="gray.600">
              to {formatTime(endTime)}
            </Text>
          </VStack>
          {isFull ? (
            <Badge colorScheme="red">Full</Badge>
          ) : isAvailable ? (
            <Badge colorScheme="green">Available</Badge>
          ) : (
            <Badge colorScheme="gray">Inactive</Badge>
          )}
        </HStack>
        <Text fontSize="sm" color="gray.600">
          {slot.bookedCount} / {slot.capacity} booked
        </Text>
        {isAvailable && (
          <Button
            colorScheme="blue"
            size="sm"
            onClick={handleBook}
            w="full"
          >
            Book Appointment
          </Button>
        )}
      </VStack>
    </Box>
  )
}

export default SlotCard

