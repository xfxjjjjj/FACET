import string
import random
from os import mkdir, path

def mkUUIDFolder(dir : str, prefix='', suffix='', length=8, maxAttempts=20):
    """
    Creates a new directory in dir with a new UUID as the name

    :param dir: Usually /csv-storage/html, the directory within which to create this folder
    :param prefix: Prefix for the name of the folder
    :param suffix: Suffix for the name of the folder
    :param length: Length of the UUID. Default 8
    :param maxAttempts: Max number of attempts to create the folder
    :return: The path to the new directory
    """
    chars = string.ascii_lowercase + string.digits
    for _ in range(maxAttempts):
        name = prefix + ''.join(random.choices(chars, k=length)) + suffix
        folder = path.join(dir, name)
        try:
            mkdir(folder)
            return folder
        except FileExistsError:
            continue  # Try again if name already exists
    return None


# Generates an empty folder for the institution with file path /csv-storage/proj/INSTITUTION NAME
def mkInstitutionFolder(dir : str, institutionName : str):
    name = institutionName
    folder = path.join(dir, name)
    # Assume this is successful (someone else will handle the error)
    mkdir(folder)
    return folder
