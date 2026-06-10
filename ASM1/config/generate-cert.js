const selfsigned = require('selfsigned');
const fs = require('fs');
const path = require('path');

const attrs = [
  { name: 'commonName', value: 'localhost' },
  { name: 'organizationName', value: 'FPT University' },
  { name: 'countryName', value: 'VN' }
];

async function generate() {
  console.log('Generating self-signed SSL certificates...');
  try {
    const pems = await selfsigned.generate(attrs, {
      keySize: 2048,
      days: 365,
      algorithm: 'sha256'
    });
    
    const keyPath = path.join(__dirname, 'key.pem');
    const certPath = path.join(__dirname, 'cert.pem');

    fs.writeFileSync(keyPath, pems.private);
    fs.writeFileSync(certPath, pems.cert);

    console.log(`SSL Certificates generated successfully:`);
    console.log(`- Private Key: ${keyPath}`);
    console.log(`- Certificate: ${certPath}`);
  } catch (err) {
    console.error('Error generating cert:', err);
  }
}

generate();
