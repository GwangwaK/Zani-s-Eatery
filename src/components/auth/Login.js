import React, { useContext, useState } from 'react';
import { Row, Col, Form, Button, Alert, InputGroup } from 'react-bootstrap';
import PageSection from '../PageSection';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../../styles/Auth.css';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError('Invalid username/email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageSection title="Login" subtitle="Sign in with your password" variant="light">
      <Row className="justify-content-center">
        <Col lg={{ span: 6 }}>
          <div className="menu-card p-4 auth-card">
            <div className="d-flex justify-content-end align-items-center mb-3">
              <div className="small text-muted">
                New here? <Link to="/register">Create account</Link>
              </div>
            </div>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form onSubmit={handlePasswordLogin}>
              <Form.Group className="mb-3">
                <Form.Label>Username or Email</Form.Label>
                <Form.Control
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname or you@example.com"
                  aria-label="Username or email"
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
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
              </Form.Group>
              <div className="d-flex gap-2 align-items-center">
                <Button type="submit" className="btn order_now" disabled={loading || !username.trim() || !password}>
                  {loading ? 'Signing in...' : 'Login'}
                </Button>
              </div>
              <div className="mt-2">
                <Button variant="link" className="p-0" disabled>
                  Forgot password?
                </Button>
              </div>
            </Form>
            <div className="mt-3 small text-muted">
              By continuing you agree to our <Link to="#">Terms</Link> and <Link to="#">Privacy</Link>.
            </div>
          </div>
        </Col>
      </Row>
    </PageSection>
  );
};

export default Login;