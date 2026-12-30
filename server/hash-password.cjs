// Read a new password from stdin; never put it in command arguments or source.
const crypto = require('node:crypto');
let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  const password = input.replace(/\r?\n$/, '');
  if (password.length < 12 || password.length > 256) {
    console.error('Use a password of 12–256 characters.');
    process.exitCode = 1;
    return;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  console.log(salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex'));
});
