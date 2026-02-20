require('dotenv').config();
const { sendApplicationStatusEmail } = require('./src/utils/email');

console.log('Testing email configuration...');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '***' + process.env.EMAIL_PASS.slice(-4) : 'NOT SET');

// Test email send
sendApplicationStatusEmail(
    'aminewerfelli20@gmail.com', // Test recipient
    'Test User',
    'Stage de test',
    'accepted',
    'Entreprise Test'
).then(result => {
    console.log('\n=== Email Test Result ===');
    console.log(result);
    process.exit(result.success ? 0 : 1);
}).catch(error => {
    console.error('\n=== Email Test Error ===');
    console.error(error);
    process.exit(1);
});
