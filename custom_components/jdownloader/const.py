"""Constants for JDownloader Local API integration."""

DOMAIN = "jdownloader"
MANUFACTURER = "JDownloader"

DEFAULT_API_URL = "http://192.168.1.181:3128"
DEFAULT_NAME = "JDownloader"
DEFAULT_REFRESH_INTERVAL = 5  # seconds

CONF_API_URL = "api_url"
CONF_REFRESH_INTERVAL = "refresh_interval"

# Sensor unique IDs
SENSOR_STATUS = "status"
SENSOR_SPEED = "speed"
SENSOR_DOWNLOADS = "downloads"
SENSOR_PACKAGES = "packages"
SENSOR_LINKGRABBER = "linkgrabber"

# Service names
SERVICE_ADD_LINK = "add_link"
SERVICE_CLEAN_FINISHED = "clean_finished"
SERVICE_MOVE_TO_DOWNLOAD = "move_to_download"
SERVICE_START = "start"
SERVICE_STOP = "stop"
SERVICE_PAUSE = "pause"
SERVICE_RESUME = "resume"
SERVICE_SPEED_LIMIT = "speed_limit"
SERVICE_DELETE_LINKGRABBER = "delete_linkgrabber"

# Service data keys
DATA_LINKS = "links"
DATA_DESTINATION_FOLDER = "destination_folder"
DATA_PACKAGE_NAME = "package_name"
DATA_AUTOSTART = "autostart"
DATA_PRIORITY = "priority"
DATA_SPEED_LIMIT_KB = "speed_limit_kb"
DATA_PACKAGE_IDS = "package_ids"
DATA_LINKGRABBER_PACKAGE_UUIDS = "linkgrabber_package_uuids"

# API endpoints
API_PING = "/device/ping"
API_GET_STATUS = "/toolbar/getStatus"
API_GET_SPEED = "/downloadcontroller/getSpeedInBps"
API_GET_CURRENT_STATE = "/downloadcontroller/getCurrentState"
API_QUERY_LINKS = "/downloadsV2/queryLinks"
API_QUERY_PACKAGES = "/downloadsV2/queryPackages"
API_ADD_LINKS = "/linkgrabberv2/addLinks"
API_START = "/downloadcontroller/start"
API_PAUSE = "/downloadcontroller/pause"
API_STOP = "/downloadcontroller/stop"
API_RESUME = "/downloadcontroller/start"
API_SET_DOWNLOAD_LIMIT = "/downloadcontroller/setDownloadLimit"
API_GET_SAVE_TO = "/linkcollector/getDownloadFolderHistorySelectionBase"
API_CLEAN_LINKGRABBER = "/linkgrabberv2/cleanup"
API_QUERY_LINKGRABBER_PACKAGES = "/linkgrabberv2/queryPackages"
API_QUERY_LINKGRABBER_LINKS = "/linkgrabberv2/queryLinks"
API_MOVE_TO_DOWNLOAD_LIST = "/linkgrabberv2/moveToDownloadlist"
API_CLEAN_DOWNLOADS = "/downloadsV2/cleanup"
API_QUERY_DOWNLOADS_PACKAGES = "/downloadsV2/queryPackages"
API_REMOVE_LINKGRABBER = "/linkgrabberv2/removeLinks"

# Cleanup actions (LinkCollectorAPIV2.cleanup)
CLEANUP_ACTION_FINISHED = "DELETE_FINISHED"
CLEANUP_ACTION_FAILED = "DELETE_FAILED"
CLEANUP_MODE_LINKS_ONLY = "REMOVE_LINKS_ONLY"

# States
STATE_IDLE = "IDLE"
STATE_ONLINE = "ONLINE"
STATE_EXTRACTION = "EXTRACTION"
