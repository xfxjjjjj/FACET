import tempfile, os, subprocess, logging

logger = logging.getLogger(__name__)

# Creates a temporary jekyll config with 'destination: ...' appended at the end
# Returns the path of the temporary jekyll file
def create_temp_jekyll_config(destination_path, jekyll_path="./jekyll"):
    # Copy the contents of the jekyll config to a temp jekyll config with the correct destination path
    content=""
    jekyll_config_path = os.path.join(jekyll_path, '_config.yml')
    with open(jekyll_config_path, 'r') as src_file:
        content = src_file.read()
    content += '\n'
    content += f'destination: "{destination_path}"'
    # Write config file into a temporary file
    fd, path = tempfile.mkstemp(prefix='', suffix='_config.yml', dir='/tmp')
    with os.fdopen(fd, 'w') as tmp_jekyll_config:
        tmp_jekyll_config.write(content)
    # Return the file path
    logger.debug(f'Creating a temporary jekyll config file {path}')
    return path

# Call jekyll
# jekyll_output_path - the destination path for jekyll
# jekyll_path        - the path of the jekyll project
def call_jekyll(jekyll_output_path="/csv-storage/report_store", jekyll_path="./jekyll"):
    temp_jekyll_config = create_temp_jekyll_config(jekyll_output_path, jekyll_path=jekyll_path)
    logger.info('Calling jekyll to generate report: ')
    process = subprocess.Popen(["bundle", "exec", "jekyll", "build", "--config", temp_jekyll_config],
                              stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT,
                              text=True,
                              bufsize=1,
                              cwd=jekyll_path)
    for line in process.stdout:
        print(line, end="")
    process.wait()

if __name__ == '__main__':
    logging.basicConfig(level=logging.DEBUG)
    call_jekyll(jekyll_output_path="../jekyll/_site", jekyll_path="../jekyll")