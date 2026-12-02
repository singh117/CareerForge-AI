export function validateEnv(serviceName, requiredKeys) {
  const missing = requiredKeys.filter(
    (key) => !process.env[key] || !String(process.env[key]).trim()
  );

  if (missing.length > 0) {
    console.error(
      `[${serviceName}] Missing required environment variable(s): ${missing.join(", ")}`
    );
    process.exit(1);
  }
}
