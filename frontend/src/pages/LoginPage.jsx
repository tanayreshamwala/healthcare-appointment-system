import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Heading,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Button,
  useToast,
  Card,
  CardBody,
  Text
} from '@chakra-ui/react'
import Layout from '../components/Layout.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

const LoginPage = () => {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()

  // Get the page the user was trying to access before login
  const from = location.state?.from?.pathname || '/admin'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Mock authentication - in a real app, this would call an API
      // For mock, we accept any credentials but require both fields
      if (!formData.username.trim() || !formData.password.trim()) {
        toast({
          title: 'Validation Error',
          description: 'Please enter both username and password',
          status: 'error',
          duration: 3000,
          isClosable: true
        })
        setLoading(false)
        return
      }

      // Mock login - accept any credentials for demonstration
      // In a real app, this would verify against a database
      login(formData.username)

      toast({
        title: 'Login Successful',
        description: `Welcome, ${formData.username}!`,
        status: 'success',
        duration: 3000,
        isClosable: true
      })

      // Redirect to the page they were trying to access, or admin dashboard
      navigate(from, { replace: true })
    } catch (error) {
      toast({
        title: 'Login Failed',
        description: error.message || 'Invalid credentials',
        status: 'error',
        duration: 5000,
        isClosable: true
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout title="Admin Login">
      <Box maxW="md" mx="auto" mt={8}>
        <Card>
          <CardBody>
            <VStack spacing={6} align="stretch">
              <Box textAlign="center">
                <Heading size="lg" mb={2}>
                  Admin Login
                </Heading>
                <Text color="gray.600" fontSize="sm">
                  Mock Authentication - Enter any username and password to continue
                </Text>
              </Box>

              <form onSubmit={handleSubmit}>
                <VStack spacing={4}>
                  <FormControl isRequired>
                    <FormLabel>Username</FormLabel>
                    <Input
                      value={formData.username}
                      onChange={(e) =>
                        setFormData({ ...formData, username: e.target.value })
                      }
                      placeholder="Enter username"
                      autoFocus
                    />
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>Password</FormLabel>
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Enter password"
                    />
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="blue"
                    w="full"
                    isLoading={loading}
                    loadingText="Logging in..."
                  >
                    Login
                  </Button>
                </VStack>
              </form>

              <Box p={4} bg="blue.50" borderRadius="md">
                <Text fontSize="sm" color="blue.700">
                  <strong>Note:</strong> This is a mock authentication system. 
                  Any username and password combination will work for demonstration purposes.
                </Text>
              </Box>
            </VStack>
          </CardBody>
        </Card>
      </Box>
    </Layout>
  )
}

export default LoginPage

