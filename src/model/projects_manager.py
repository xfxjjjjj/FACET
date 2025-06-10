import json
import logging
import os
import shutil

from .proj_utils import mkUUIDFolder
from os import path, PathLike
from os.path import exists, join

logger = logging.getLogger(__name__)

class Project:
    def __init__(self, dir: PathLike):
        self.dir = dir

    def __reportPath(self):
        return join(self.dir, 'report.md')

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
        if os.path.isdir(dst):
            dst = os.path.join(dst, os.path.basename(src))
        if os.path.exists(dst):
            # don't override if already file existed
            # keep both versions instead
            os.rename(dst, f'{dst}-backup')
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

class ProjectsManager:
    def __init__(self, projpath, htmlpath, jekyllpath):
        self.projpath = projpath
        self.htmlpath = htmlpath
        self.jekyllpath = jekyllpath
        if not self.checkValidDatapath():
            raise Exception('Datapath is not valid')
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
        return join(self.__projFolder(), 'default-project')

    # Checks that the datapath provided to this class
    def checkValidDatapath(self):
        if not exists(self.__projFolder()):
            logger.error('projpath folder does not exist')
            return False
        if not exists(self.__defaultProjPath()):
            logger.error('projpath/default-project does not exist')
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

    def createNewProject(self, accessHash = ''):
        uuidPath = mkUUIDFolder(self.__projFolder(), prefix='', suffix='', length=8, maxAttempts=20)
        if uuidPath is None:
            logger.error('Failed to create new project folder')
            return None
        logger.info(f'Creating new project at {uuidPath}')

        # Copy the default template into the PROJ/UUID folder
        shutil.copytree(self.__defaultProjPath(), uuidPath, dirs_exist_ok=True)

        # Finds UUID
        uuid = path.basename(uuidPath)

        # Create access metadata
        metadata = {
            'accessHash': accessHash,
        }
        json.dump(metadata, open(
            os.path.join(self.__projPath(uuid), "metadata.json"),
            mode = 'x'))

        return uuid

    def getProject(self, uuid):
        project = Project(self.__projPath(uuid))
        if not project.isValidProject():
            logger.info(f'Project {uuid} is not valid, repairing with {self.__defaultProjPath()}')
            project.repairWith(self.__defaultProjPath())
        return project

    def compileProject(self, uuid):
        raise NotImplementedError()

    def deleteProject(self, uuid):
        raise NotImplementedError()