import logging
import shutil

from .proj_utils import mkUUIDFolder
from os import path, PathLike
from os.path import exists, join

logger = logging.getLogger(__name__)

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

    def __html(self):
        return self.htmlpath

    def __proj(self):
        return self.projpath

    def __default_proj(self):
        return join(self.__proj(), 'default-project')

    # Checks that the datapath provided to this class
    def checkValidDatapath(self):
        if not exists(self.__proj()):
            logger.error('projpath folder does not exist')
            return False
        if not exists(self.__default_proj()):
            logger.error('projpath/default-project does not exist')
            return False
        if not exists(join(self.__default_proj(), 'csv')):
            logger.error('projpath/default-project/csv does not exist')
            return False
        if not exists(join(self.__default_proj(), 'report.md')):
            logger.error('projpath/default-project/report.md does not exist')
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

    def createNewProject(self):
        uuidPath = mkUUIDFolder(self.__proj(), prefix='', suffix='', length=8, maxAttempts=20)
        if uuidPath is None:
            logger.error('Failed to create new project folder')
            return None
        logger.info(f'Creating new project at {uuidPath}')

        # Copy the default template into the PROJ/UUID folder
        shutil.copytree(self.__default_proj(), uuidPath, dirs_exist_ok=True)

        return path.basename(uuidPath)

    def compileProject(self, uuid):
        raise NotImplementedError()

    def deleteProject(self, uuid):
        raise NotImplementedError()