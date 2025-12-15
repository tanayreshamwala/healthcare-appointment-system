import { Box, Container, Heading, Flex, Button } from "@chakra-ui/react";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

const Layout = ({ children, title }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <Box minH="100vh" bg="gray.50">
      <Box bg="blue.600" color="white" py={4} mb={8}>
        <Container maxW="container.xl">
          <Flex
            justify="space-between"
            align="center"
            direction={{ base: "column", md: "row" }}
            gap={4}
          >
            <Heading size={{ base: "md", md: "lg" }}>
              Healthcare Appointment System
            </Heading>
            <Flex
              gap={3}
              flexWrap="wrap"
              justify={{ base: "center", md: "flex-end" }}
              align="center"
            >
              <Button
                as={RouterLink}
                to="/"
                variant={location.pathname === "/" ? "solid" : "ghost"}
                colorScheme={
                  location.pathname === "/" ? "whiteAlpha" : "whiteAlpha"
                }
                bg={
                  location.pathname === "/" ? "whiteAlpha.300" : "transparent"
                }
                color="white"
                _hover={{
                  bg:
                    location.pathname === "/"
                      ? "whiteAlpha.400"
                      : "whiteAlpha.200",
                  transform: "translateY(-1px)",
                }}
                _active={{
                  bg: "whiteAlpha.400",
                }}
                transition="all 0.2s"
                fontSize={{ base: "sm", md: "md" }}
                fontWeight={location.pathname === "/" ? "semibold" : "normal"}
                borderRadius="md"
                px={4}
                py={2}
              >
                Patient View
              </Button>
              {isAuthenticated ? (
                <>
                  <Button
                    as={RouterLink}
                    to="/admin"
                    variant={location.pathname === "/admin" ? "solid" : "ghost"}
                    colorScheme={
                      location.pathname === "/admin" ? "whiteAlpha" : "whiteAlpha"
                    }
                    bg={
                      location.pathname === "/admin"
                        ? "whiteAlpha.300"
                        : "transparent"
                    }
                    color="white"
                    _hover={{
                      bg:
                        location.pathname === "/admin"
                          ? "whiteAlpha.400"
                          : "whiteAlpha.200",
                      transform: "translateY(-1px)",
                    }}
                    _active={{
                      bg: "whiteAlpha.400",
                    }}
                    transition="all 0.2s"
                    fontSize={{ base: "sm", md: "md" }}
                    fontWeight={
                      location.pathname === "/admin" ? "semibold" : "normal"
                    }
                    borderRadius="md"
                    px={4}
                    py={2}
                  >
                    Admin Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    colorScheme="whiteAlpha"
                    color="white"
                    _hover={{
                      bg: "whiteAlpha.200",
                      transform: "translateY(-1px)",
                    }}
                    transition="all 0.2s"
                    fontSize={{ base: "sm", md: "md" }}
                    borderRadius="md"
                    px={4}
                    py={2}
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    Logout ({user?.username})
                  </Button>
                </>
              ) : (
                <Button
                  as={RouterLink}
                  to="/admin"
                  variant="ghost"
                  colorScheme="whiteAlpha"
                  color="white"
                  _hover={{
                    bg: "whiteAlpha.200",
                    transform: "translateY(-1px)",
                  }}
                  transition="all 0.2s"
                  fontSize={{ base: "sm", md: "md" }}
                  borderRadius="md"
                  px={4}
                  py={2}
                >
                  Admin Dashboard
                </Button>
              )}
            </Flex>
          </Flex>
        </Container>
      </Box>
      <Container maxW="container.xl" pb={8} px={{ base: 4, md: 6 }}>
        {title && (
          <Heading size={{ base: "lg", md: "xl" }} mb={6}>
            {title}
          </Heading>
        )}
        {children}
      </Container>
    </Box>
  );
};

export default Layout;
