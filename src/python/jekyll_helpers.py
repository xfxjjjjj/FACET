import tempfile, os, subprocess, logging, shutil, random, string

logger = logging.getLogger(__name__)

# Creates a temporary jekyll config with 'destination: ...' appended at the end
# Returns the path of the temporary jekyll file
def create_temp_jekyll_config(destination_path, jekyll_path="./jekyll"):
    # Copy the contents of the jekyll config to a temp jekyll config with the correct destination path
    content=""
    jekyll_config_path = os.path.join(jekyll_path, '_config.yml')
    with open(jekyll_config_path, 'r') as src_file:
        content = src_file.read()
    content += f'\ndestination: "{os.path.abspath(destination_path)}"'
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
def call_jekyll(
        jekyll_output_path="/csv-storage/report_store",
        jekyll_path="./jekyll",
        jekyll_baseurl=""
):
    temp_jekyll_config = create_temp_jekyll_config(jekyll_output_path, jekyll_path=jekyll_path)
    logger.info('Calling jekyll to generate report: ')
    logger.info(f'jekyll baseurl: {jekyll_baseurl}')
    process = subprocess.Popen(["bundle", "exec", "jekyll", "build", "--config", temp_jekyll_config, "--baseurl", jekyll_baseurl],
                              stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT,
                              text=True,
                              bufsize=1,
                              cwd=jekyll_path)
    for line in process.stdout:
        print(line, end="")
    process.wait()

def mkdtemp_alnum(dir=None, prefix='', suffix='', length=8):
    """
    Creates a new directory in dir with a new UUID as the name

    :param dir: Usually /csv-storage/html, the directory within which to create this folder
    :param prefix: Prefix for the name of the folder
    :param suffix: Suffix for the name of the folder
    :param length: Length of the UUID. Default 8
    :return: The path to the new directory
    """
    chars = string.ascii_lowercase + string.digits
    path=""
    while True:
        name = prefix + ''.join(random.choices(chars, k=length)) + suffix
        path = os.path.join(dir or tempfile.gettempdir(), name)
        try:
            os.mkdir(path)
            return path
        except FileExistsError:
            continue  # Try again if name already exists
    return path

# Copy a markdown file into the report jekyll project and call jekyll to generate the report website
def generate_report(
        markdown_file,
        baseurl,
        report_folder="/csv-storage/html/",
        jekyll_path="./jekyll",
        destinationDirectory = ""
):
    """
    Sets up for a call to Jekyll after performing input verification.

    :param markdown_file:
        The path of the markdown file can be a relative or absolute path, ex ./example0/report.md
    :param baseurl:
        The baseurl that the reports will be served from
    :param report_folder:
        The folder where the finalised html css js files will be put
    :param jekyll_path:
        The folder of the jekyll project
    :param destinationDirectory:
        Destination directory. If empty, then assumed that we need to create a new report. If not empty, then we use the destination directory instead of creating a new report
    :return:
        UUID of the where the report is stored
    """

    if not os.path.exists(markdown_file):
        logger.error(f'"{markdown_file}" markdown file does not exist, skipping generation')
        return None
    if not os.path.exists(report_folder):
        logger.error(f'"{report_folder}" report folder does not exist, skipping generation')
        return None

    if destinationDirectory == "":
        report_dir = mkdtemp_alnum(dir=report_folder)
    else:
        report_dir = destinationDirectory

    logger.debug(f'Generating report from "{markdown_file}" using "{jekyll_path}" project to "{report_dir}"')

    jekyll_markdown = os.path.join(jekyll_path, 'report.md')
    with open(jekyll_markdown, "w") as file:
        file.write(
"""---
layout: default
title: Greenhouse Gas Assessment of Food Purchased
date: 2025-05-03
---
""")
        with open(markdown_file, "r") as mdFile:
            file.write(mdFile.read())
    call_jekyll(
        jekyll_output_path=report_dir,
        jekyll_path=jekyll_path,
        jekyll_baseurl=os.path.join(baseurl, os.path.basename(report_dir)),
    )

    return os.path.basename(report_dir)

if __name__ == '__main__':
    logging.basicConfig(level=logging.DEBUG)
    generate_report(
        "../markdown_reports/report.md",
        "",
        report_folder="../generated_reports/",
        jekyll_path="../jekyll",
    )