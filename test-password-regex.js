// Test the password regex
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const testPasswords = [
  'ChangeThisPassword123!',
  'ChangeThisPassword123',
  'changethispassword123!',
  'CHANGETHISPASSWORD123!',
  'ChangeThisPassword!',
  'Abc123!@#',
  'Test123!',
  'Password123!',
  'Admin123!',
  'ChangeThisPassword123@',
  'ChangeThisPassword123$',
  'ChangeThisPassword123%',
  'ChangeThisPassword123*',
  'ChangeThisPassword123?',
  'ChangeThisPassword123&',
];

console.log('Testing password regex:\n');
console.log('Regex:', passwordRegex.toString());
console.log('');

testPasswords.forEach(password => {
  const isValid = passwordRegex.test(password);
  console.log(`${isValid ? '✅' : '❌'} "${password}"`);
  
  if (!isValid) {
    // Check which parts fail
    const checks = {
      'Has lowercase': /[a-z]/.test(password),
      'Has uppercase': /[A-Z]/.test(password),
      'Has number': /\d/.test(password),
      'Has special char (@$!%*?&)': /[@$!%*?&]/.test(password),
      'Only allowed chars': /^[A-Za-z\d@$!%*?&]+$/.test(password),
      'At least 8 chars': password.length >= 8,
    };
    
    Object.entries(checks).forEach(([check, result]) => {
      console.log(`  ${result ? '✓' : '✗'} ${check}`);
    });
  }
  console.log('');
});