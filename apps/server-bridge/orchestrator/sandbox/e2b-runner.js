const { Sandbox } = require('@e2b/code-interpreter');

class E2BRunner {
  /**
   * Executes a test run in an E2B Sandbox
   * @param {string} masterPatchContent - The merged code content to test
   * @param {string} targetFilePath - The file path where the patch should be applied
   * @returns {Promise<Object>} JSON object with logs and exit code
   */
  async executeTestRun(masterPatchContent, targetFilePath) {
    let sandbox;
    try {
      // 1. Initialize a new E2B Sandbox
      sandbox = await Sandbox.create();

      // 2. Use sandbox.files.write to inject the merged code
      await sandbox.files.write(targetFilePath, masterPatchContent);

      // 3. Execute the test command with 60s timeout
      const execution = await sandbox.commands.run('npm test', { timeout: 60000 });

      // 4. Capture stdout and stderr
      const stdout = execution.stdout;
      const stderr = execution.stderr;
      const exitCode = execution.exitCode;

      // 6. Return JSON object
      return {
        stdout: stdout,
        stderr: stderr,
        exitCode: exitCode
      };
    } catch (error) {
      return {
        error: error.message,
        stdout: "",
        stderr: error.message,
        exitCode: -1
      };
    } finally {
      // 5. Close the sandbox
      if (sandbox) {
        try {
          await sandbox.kill();
        } catch (closeError) {
          console.error("Failed to close sandbox:", closeError);
        }
      }
    }
  }
}

module.exports = { E2BRunner };
