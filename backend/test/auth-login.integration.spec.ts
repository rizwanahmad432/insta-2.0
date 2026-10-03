import request from 'supertest';

describe('Authentication API Integration Tests - POST /api/auth/login', () => {
  const baseURL = 'http://localhost:3000';
  const targetEmail = 'rizahmad432@gmail.com';
  const targetPassword = 'Rizwan123@';

  describe('Core Test Case: Valid User Authentication', () => {
    it('should authenticate successfully with valid credentials and return 200 with JWT tokens', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          email: targetEmail,
          password: targetPassword,
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');

      // Assert access token is a valid non-empty JWT string
      const { accessToken, refreshToken, user } = response.body;
      expect(typeof accessToken).toBe('string');
      expect(accessToken.split('.')).toHaveLength(3); // JWT format: header.payload.signature

      // Assert refresh token format
      expect(typeof refreshToken).toBe('string');
      expect(refreshToken.split('.')).toHaveLength(3);

      // Assert user payload integrity
      expect(user).toHaveProperty('id');
      expect(user.email).toBe(targetEmail);
      expect(user).toHaveProperty('username');
      expect(user).toHaveProperty('role');

      // Decode JWT payload to verify claims
      const tokenPayloadBase64 = accessToken.split('.')[1];
      const tokenPayload = JSON.parse(
        Buffer.from(tokenPayloadBase64, 'base64').toString('utf-8'),
      );

      expect(tokenPayload).toHaveProperty('sub', user.id);
      expect(tokenPayload).toHaveProperty('email', targetEmail);
      expect(tokenPayload).toHaveProperty('role', user.role);
      expect(tokenPayload).toHaveProperty('exp');
      expect(tokenPayload).toHaveProperty('iat');

      // Assert token validity is ~15 minutes (900 seconds)
      const tokenDuration = tokenPayload.exp - tokenPayload.iat;
      expect(tokenDuration).toBe(900);
    });
  });

  describe('Edge Cases: Invalid Credentials & Authentication Errors', () => {
    it('should reject login with incorrect password and return 401 Unauthorized', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          email: targetEmail,
          password: 'IncorrectPassword!999',
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toMatch(/invalid credentials/i);
    });

    it('should reject login for a non-existent email and return 401 Unauthorized', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent_user_99999@test.com',
          password: targetPassword,
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toMatch(/invalid credentials/i);
    });
  });

  describe('Edge Cases: Input Validation via Zod Schema', () => {
    it('should return 400 Bad Request when email is missing or empty', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          password: targetPassword,
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when email format is invalid', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          email: 'invalid-email-format',
          password: targetPassword,
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 Bad Request when password is empty', async () => {
      const response = await request(baseURL)
        .post('/api/auth/login')
        .send({
          email: targetEmail,
          password: '',
        })
        .set('Accept', 'application/json');

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });
  });
});
