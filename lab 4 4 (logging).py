#part 4 logging
#7. logging module

import logging

logging.basicConfig(
    filename="app.log",
    level=logging.DEBUG,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)

logging.debug("Starting product import")
logging.info("Loaded 3 product records")
logging.warning("Stock is low for P003")
logging.error("Failed to validate P002")
logging.critical("Database connection lost")

