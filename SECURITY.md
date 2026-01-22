# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within Family Shield, please send an email to security@familyshield.app. All security vulnerabilities will be promptly addressed.

Please do NOT create public GitHub issues for security vulnerabilities.

## Security Measures

### Data Encryption
- All data transmitted over HTTPS/TLS 1.3
- AES-256 encryption for backed-up data
- End-to-end encryption for sensitive information

### Authentication
- Firebase Authentication with secure token management
- Support for 2FA (Two-Factor Authentication)
- Biometric authentication (Face ID, Fingerprint)
- Secure password storage (Firebase handles hashing)

### Data Storage
- Firebase Realtime Database with security rules
- Firebase Cloud Storage with access control
- Expo SecureStore for local sensitive data
- No plain text storage of passwords or tokens

### API Security
- Rate limiting on all endpoints
- Input validation and sanitization
- CSRF protection
- XSS prevention

### Privacy
- GDPR compliant data handling
- User consent for location tracking
- Right to data deletion
- Data export functionality

### Infrastructure
- Hosted on Google Cloud Platform (Firebase)
- DDoS protection
- Regular security updates
- Automated vulnerability scanning

## Best Practices for Users

1. **Strong Passwords**: Use at least 12 characters with mixed case, numbers, and symbols
2. **Enable 2FA**: Add an extra layer of security
3. **Regular Updates**: Keep the app updated to the latest version
4. **Secure Device**: Use device lock screen and biometric auth
5. **Review Permissions**: Only grant necessary permissions
6. **Logout on Shared Devices**: Always logout on devices shared with others

## Dependency Management

We regularly update dependencies to patch known vulnerabilities:
- Monthly security audits with `npm audit`
- Automated dependency updates via Dependabot
- Manual review of critical security patches

## Compliance

- **GDPR**: European data protection regulation
- **CCPA**: California Consumer Privacy Act
- **COPPA**: Children's Online Privacy Protection Act (age 13+)

## Incident Response

In case of a security breach:
1. Immediate investigation and containment
2. User notification within 72 hours
3. Transparent communication of impact
4. Post-incident analysis and prevention measures

## Contact

For security concerns: security@familyshield.app
For general support: support@familyshield.app
