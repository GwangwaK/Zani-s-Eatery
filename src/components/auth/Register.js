import React, { useContext, useState } from 'react';
import { Row, Col, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import PageSection from '../PageSection';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Auth.css';

const Register = () => {
  const { register } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(username, email, password);
      navigate('/login');
    } catch (err) {
      setError('Registration failed. Please check details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageSection title="Register" subtitle="Create your account with a password" variant="light">
      <Row className="justify-content-center">
        <Col lg={{ span: 6 }}>
          <div className="menu-card p-4 auth-card">
            <div className="d-flex justify-content-end align-items-center mb-3">
              <div className="small text-muted">
                Already have an account? <Link to="/login">Login</Link>
              </div>
            </div>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handlePasswordRegister}>
              <Form.Group className="mb-3">
                <Form.Label>Username</Form.Label>
                <Form.Control
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  aria-label="Username"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    aria-label="Password"
                  />
                  <Button
                    variant="outline-secondary"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </Button>
                </InputGroup>
                <Form.Text className="text-muted">Use at least 8 characters.</Form.Text>
              </Form.Group>
              <div className="d-flex gap-2 align-items-center">
                <Button
                  type="submit"
                  className="btn order_now"
                  disabled={
                    loading ||
                    !username.trim() ||
                    !email.trim() ||
                    !email.includes('@') ||
                    !password || password.length < 8
                  }
                >
                  {loading ? 'Creating account...' : 'Register'}
                </Button>
              </div>
              <div className="mt-3 small text-muted">
                By creating an account you agree to our <Link to="#">Terms</Link> and <Link to="#">Privacy</Link>.
              </div>
            </Form>
            <div className="mt-3 small text-muted">
              Securely handled and never shared.
            </div>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default Register;