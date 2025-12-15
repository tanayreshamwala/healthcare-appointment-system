import { Box, Text, Badge, VStack, HStack } from '@chakra-ui/react'

const DoctorCard = ({ doctor, onSelect, isSelected }) => {
  return (
    <Box
      p={5}
      borderWidth="1px"
      borderRadius="lg"
      bg={isSelected ? 'blue.50' : 'white'}
      borderColor={isSelected ? 'blue.500' : 'gray.200'}
      cursor="pointer"
      transition="all 0.2s"
      _hover={{
        borderColor: 'blue.400',
        boxShadow: 'md',
        transform: 'translateY(-2px)'
      }}
      onClick={onSelect}
    >
      <VStack align="stretch" spacing={2}>
        <HStack justify="space-between">
          <Text fontSize="xl" fontWeight="bold">
            {doctor.name}
          </Text>
        </HStack>
        {doctor.specialization && (
          <Badge colorScheme="blue" w="fit-content">
            {doctor.specialization}
          </Badge>
        )}
      </VStack>
    </Box>
  )
}

export default DoctorCard

