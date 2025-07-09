import json
import logging
import os
import shutil

from .jekyll_helpers import generate_report, mkdtemp_alnum
from .proj_utils import mkInstitutionFolder
from os import path, PathLike
from os.path import exists, join

logger = logging.getLogger(__name__)

class Project:
    def __init__(self, dir: PathLike):
        self.dir = dir

    def __reportPath(self):
        return join(self.dir, 'report.md')

    def uuid(self):
        return path.basename(self.dir)

    def path(self):
        """
        :return: Path to the directory of the project
        """
        return self.dir

    def getMetadata(self):
        """
        Returns a dictionary containing all the metadata stored about the project
        :return: Dictionary metadata object
        """
        metadata = {}
        with open(os.path.join(self.path(), "metadata.json"), "r") as file:
            metadata = json.load(file)

        return metadata

    def isValidProject(self) -> bool:
        if not path.exists(self.dir):
            logger.debug(f"Project directory does not exist: {self.dir}")
            return False
        if not path.exists(self.__reportPath()):
            logger.debug(f"Project report file does not exist: {self.__reportPath()}")
            return False
        # TODO something to check csv and metadata exists after we finalise new format
        return True

    def __copy_func(self, src, dst):
        if not os.path.exists(dst):
            shutil.copy2(src, dst)

    def repairWith(self, validProjPath):
        """
        Assuming that this project is broken (but not guaranteed to be completely broken), it
        fixes it by copying the missing components from /app/csv-storage/proj/default-project
        :param validProjPath: Default project folder path
        :return: None
        """
        shutil.copytree(src = validProjPath, dst = self.dir, dirs_exist_ok=True, copy_function = self.__copy_func)

    def getReportContents(self) -> str:
        with open(self.__reportPath(), "r") as reportMd:
            return reportMd.read()

    def writeReport(self, contents) -> None:
        with open(self.__reportPath(), "w") as reportMd:
            reportMd.write(contents)

    def writeProjectName(self, projectName):
        # Reads existing project metadata and rename the name
        with open(os.path.join(self.dir, "metadata.json"), mode = 'r') as file:
            metadata = json.load(file)
            metadata["name"] = projectName

        # Dump the new name into project metadata file
        with open(os.path.join(self.dir, "metadata.json"), mode='w') as file:
            json.dump(metadata, file)

    def writeProjectPassword(self, password):
        # Reads existing project metadata and sets the new password
        with open(os.path.join(self.dir, "metadata.json"), mode = 'r') as file:
            metadata = json.load(file)
            metadata["accessHash"] = password

        # Dump the new name into project metadata file
        with open(os.path.join(self.dir, "metadata.json"), mode='w') as file:
            json.dump(metadata, file)

    def compileTo(self, jekyllPath, destinationPath, baseurl) -> bool:
        # TODO check that project name is in metadata
        # Check that csv data exists, etc.
        if not os.path.exists(destinationPath):
            os.mkdir(destinationPath)
        generate_report(
            markdown_file = self.__reportPath(),
            baseurl = baseurl,
            report_dir = destinationPath,
            jekyll_path = jekyllPath,
        )

        # Copy project name
        with open(os.path.join(self.dir, "metadata.json"), 'r') as file:
            metadataPrivate : dict = json.load(file)

        # Copy project metadata into report metadata json file, omitting the password
        metadataPublic = {}
        metadataPublic["name"] = metadataPrivate["name"]

        with open(os.path.join(destinationPath, "metadata.json"), 'w') as file:
            json.dump(metadataPublic, file)

        return True


class ProjectsManager:
    def __init__(self, projpath, defaultProjPath, htmlpath, jekyllpath):
        self.projpath = projpath
        self.htmlpath = htmlpath
        self.jekyllpath = jekyllpath
        self.defaultProjPath = defaultProjPath
        if not self.checkValidDatapath():
            raise Exception('Datapath is not valid')
        if not Project(defaultProjPath).isValidProject():
            raise Exception('Default project is not valid')
        if not self.checkValidHtmlpath():
            raise Exception('Htmlpath is not valid')
        if not self.checkValidJekyllpath():
            raise Exception('Jekyll path is not valid')

    def __htmlPath(self):
        """
        Returns the HTML path, i.e.,
        /csv-storage/html/imperial
        """
        return self.htmlpath

    def __projFolder(self):
        return self.projpath

    def __projPath(self, uuid):
        return path.join(self.projpath, uuid)

    def __defaultProjPath(self):
        return self.defaultProjPath

    def __jekyllPath(self):
        return self.jekyllpath

    # Checks that the datapath provided to this class
    def checkValidDatapath(self):
        if not path.isdir(self.__projFolder()):
            logger.error(f'projpath folder ({self.__projFolder()}) does not exist')
            return False
        if not path.isdir(self.__defaultProjPath()):
            logger.error(f'projpath/default-project ({self.__defaultProjPath()}) does not exist')
            return False
        if not Project(self.__defaultProjPath()).isValidProject():
            logger.error('projpath/default-project is not valid project')
            logger.info(f'Turn logger level to debug to print reason for invalid project')
            return False
        return True

    def checkValidHtmlpath(self):
        if not exists(self.htmlpath):
            logger.error('htmlpath folder does not exist')
            return False
        return True

    def checkValidJekyllpath(self):
        if not exists(self.jekyllpath):
            logger.error('jekyllpath does not exist')
            return False
        if not exists(join(self.jekyllpath, '_config.yml')):
            logger.error('jekyll/_config.yml does not exist')
            return False
        return True

    def createNewProject(self, institutionName, accessHash = '') -> Project:
        uuidPath = mkInstitutionFolder(self.__projFolder(), institutionName)
        if uuidPath is None:
            logger.error('Failed to create new project folder')
            return None
        logger.info(f'Creating new project at {uuidPath}')

        # Copy the default template into the PROJ/UUID folder
        try:
            shutil.copytree(self.__defaultProjPath(),uuidPath, copy_function=shutil.copy2, dirs_exist_ok=True)
        except shutil.Error as e:
            logger.warning(f'Shutil errored but it should still work')

        # Finds UUID
        uuid = path.basename(uuidPath)

        # Create access metadata
        metadata = {
            'accessHash': accessHash,
        }
        with open(os.path.join(self.__projPath(uuid), "metadata.json"), mode = 'w') as metadataFile:
            json.dump(metadata, metadataFile)

        return Project(self.__projPath(uuid))

    def checkValidProject(self, uuid):
        project = Project(self.__projPath(uuid))
        return project.isValidProject()

    def getProject(self, uuid):
        """
        Given the project ID, returns a Project object for that project ID

        :param uuid:
        :return:
        """
        project = Project(self.__projPath(uuid))
        if not project.isValidProject():
            logger.info(f'Project {uuid} is not valid, repairing with {self.__defaultProjPath()}')
            project.repairWith(self.__defaultProjPath())
        return project

    def compileProject(self, project : Project):
        project.compileTo(
            jekyllPath = self.__jekyllPath(),
            destinationPath = path.join(self.__htmlPath(), project.uuid()),
            baseurl = '/r/' + project.uuid(),
        )

    def deleteProject(self, uuid):
        raise NotImplementedError()