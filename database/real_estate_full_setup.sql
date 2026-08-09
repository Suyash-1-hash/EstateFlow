CREATE DATABASE IF NOT EXISTS DBMS_Project;
USE DBMS_Project;

CREATE TABLE IF NOT EXISTS admin(
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    admin_name VARCHAR(100) NOT NULL,
    contact_no VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
) AUTO_INCREMENT = 25900001;

CREATE TABLE IF NOT EXISTS owner(
    owner_id INT PRIMARY KEY AUTO_INCREMENT,
    owner_name VARCHAR(100) NOT NULL,
    contact_no VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255) NOT NULL
) AUTO_INCREMENT = 26000001;

CREATE TABLE IF NOT EXISTS agent(
    agent_id INT PRIMARY KEY AUTO_INCREMENT,
    agent_name VARCHAR(100) NOT NULL,
    contact_no VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255) NOT NULL,
    rating DECIMAL(2,1) DEFAULT 0.0
) AUTO_INCREMENT = 26100001;

CREATE TABLE IF NOT EXISTS buyer(
    buyer_id INT PRIMARY KEY AUTO_INCREMENT,
    buyer_name VARCHAR(100) NOT NULL,
    contact_no VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(100) UNIQUE,
    category VARCHAR(10) CHECK(category IN ('buy', 'rent')),
    status INT DEFAULT 0,
    password VARCHAR(255) NOT NULL
) AUTO_INCREMENT = 26200001;

CREATE TABLE IF NOT EXISTS property_details(
    property_id INT PRIMARY KEY AUTO_INCREMENT,
    address VARCHAR(300) NOT NULL,
    city VARCHAR(50) NOT NULL,
    date_listed DATE NOT NULL,
    year_of_construction INT NOT NULL CHECK(year_of_construction > 0),
    no_of_bedrooms INT CHECK(no_of_bedrooms >= 0),
    size DECIMAL(10,2) CHECK(size > 0),
    owner_id INT NOT NULL,
    FOREIGN KEY (owner_id) REFERENCES owner(owner_id) ON DELETE CASCADE
) AUTO_INCREMENT = 26300001;

CREATE TABLE IF NOT EXISTS property_for_sale(
    sale_id INT PRIMARY KEY AUTO_INCREMENT,
    sale_date DATE DEFAULT NULL,
    sale_price DECIMAL(12,2) NOT NULL CHECK(sale_price > 0),
    property_id INT NOT NULL UNIQUE,
    agent_id INT NOT NULL,
    buyer_id INT,
    FOREIGN KEY (property_id) REFERENCES property_details(property_id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES agent(agent_id),
    FOREIGN KEY (buyer_id) REFERENCES buyer(buyer_id) ON DELETE SET NULL
) AUTO_INCREMENT = 26400001;

CREATE TABLE IF NOT EXISTS property_for_rent(
    rental_id INT PRIMARY KEY AUTO_INCREMENT,
    start_date DATE DEFAULT NULL,
    end_date DATE DEFAULT NULL,
    rental_price DECIMAL(12,2) NOT NULL CHECK(rental_price > 0),
    property_id INT NOT NULL,
    agent_id INT NOT NULL,
    buyer_id INT,
    FOREIGN KEY (property_id) REFERENCES property_details(property_id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES agent(agent_id),
    FOREIGN KEY (buyer_id) REFERENCES buyer(buyer_id) ON DELETE SET NULL
) AUTO_INCREMENT = 26500001;

CREATE TABLE IF NOT EXISTS property_requests (
    request_id INT PRIMARY KEY AUTO_INCREMENT,
    property_id INT NOT NULL,
    buyer_id INT NOT NULL,
    agent_id INT NOT NULL,
    request_type VARCHAR(10) NOT NULL CHECK (request_type IN ('buy', 'rent')),
    status VARCHAR(10) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES property_details(property_id) ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES buyer(buyer_id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES agent(agent_id)
);

DROP PROCEDURE IF EXISTS add_property;
DELIMITER //
CREATE PROCEDURE add_property(
    IN p_address VARCHAR(300),
    IN p_city VARCHAR(50),
    IN p_date_listed DATE,
    IN p_year INT,
    IN p_bedrooms INT,
    IN p_size DECIMAL(10,2),
    IN p_owner_id INT,
    IN p_type VARCHAR(10),
    IN p_price DECIMAL(12,2),
    IN p_agent_id INT
)
BEGIN
    DECLARE new_property_id INT;

    INSERT INTO property_details(address, city, date_listed, year_of_construction, no_of_bedrooms, size, owner_id)
    VALUES (p_address, p_city, p_date_listed, p_year, p_bedrooms, p_size, p_owner_id);

    SET new_property_id = LAST_INSERT_ID();

    IF p_type = 'sale' THEN
        INSERT INTO property_for_sale(sale_price, property_id, agent_id)
        VALUES (p_price, new_property_id, p_agent_id);
    ELSEIF p_type = 'rent' THEN
        INSERT INTO property_for_rent(rental_price, property_id, agent_id)
        VALUES (p_price, new_property_id, p_agent_id);
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid property type. Use sale or rent';
    END IF;
END //
DELIMITER ;

DROP TRIGGER IF EXISTS trg_update_buyer_purchase;
DELIMITER //
CREATE TRIGGER trg_update_buyer_purchase
AFTER UPDATE ON property_for_sale
FOR EACH ROW
BEGIN
    IF OLD.buyer_id IS NULL AND NEW.buyer_id IS NOT NULL THEN
        UPDATE buyer SET status = status + 1 WHERE buyer_id = NEW.buyer_id;
    END IF;
END //
DELIMITER ;

DROP PROCEDURE IF EXISTS buy_property;
DELIMITER //
CREATE PROCEDURE buy_property(IN p_property_id INT, IN p_buyer_id INT)
BEGIN
    DECLARE v_category VARCHAR(10);
    SELECT category INTO v_category FROM buyer WHERE buyer_id = p_buyer_id;

    IF v_category IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Buyer does not exist';
    END IF;

    IF v_category != 'buy' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Buyer is not eligible for buying';
    END IF;

    UPDATE property_for_sale
    SET buyer_id = p_buyer_id, sale_date = CURDATE()
    WHERE property_id = p_property_id AND buyer_id IS NULL;
END //
DELIMITER ;

DROP TRIGGER IF EXISTS trg_rent_update;
DELIMITER //
CREATE TRIGGER trg_rent_update
AFTER UPDATE ON property_for_rent
FOR EACH ROW
BEGIN
    IF OLD.buyer_id IS NULL AND NEW.buyer_id IS NOT NULL THEN
        UPDATE buyer SET status = status + 1 WHERE buyer_id = NEW.buyer_id;
    END IF;

    IF OLD.end_date IS NULL AND NEW.end_date IS NOT NULL THEN
        UPDATE buyer SET status = status - 1 WHERE buyer_id = NEW.buyer_id;
    END IF;
END //
DELIMITER ;

DROP PROCEDURE IF EXISTS end_rent;
DELIMITER //
CREATE PROCEDURE end_rent(IN p_rental_id INT)
BEGIN
    DECLARE v_property_id INT;
    DECLARE v_agent_id INT;
    DECLARE v_price DECIMAL(12,2);
    DECLARE v_buyer_id INT;

    SELECT property_id, agent_id, rental_price, buyer_id
    INTO v_property_id, v_agent_id, v_price, v_buyer_id
    FROM property_for_rent
    WHERE rental_id = p_rental_id;

    IF v_buyer_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Property is not yet rented';
    END IF;

    UPDATE property_for_rent SET end_date = CURDATE() WHERE rental_id = p_rental_id;

    INSERT INTO property_for_rent(property_id, agent_id, rental_price, buyer_id, start_date, end_date)
    VALUES (v_property_id, v_agent_id, v_price, NULL, NULL, NULL);
END //
DELIMITER ;

DROP PROCEDURE IF EXISTS rent_property;
DELIMITER //
CREATE PROCEDURE rent_property(IN p_rental_id INT, IN p_buyer_id INT)
BEGIN
    DECLARE v_category VARCHAR(10);
    SELECT category INTO v_category FROM buyer WHERE buyer_id = p_buyer_id;

    IF v_category IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Buyer does not exist';
    END IF;

    IF v_category != 'rent' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Buyer is not eligible for renting';
    END IF;

    UPDATE property_for_rent
    SET buyer_id = p_buyer_id, start_date = CURDATE()
    WHERE rental_id = p_rental_id AND buyer_id IS NULL AND end_date IS NULL;
END //
DELIMITER ;

DROP PROCEDURE IF EXISTS create_property_request;
DELIMITER //
CREATE PROCEDURE create_property_request(IN p_property_id INT, IN p_buyer_id INT, IN p_request_type VARCHAR(10))
BEGIN
    DECLARE v_agent_id INT;
    DECLARE v_exists INT DEFAULT 0;

    IF p_request_type = 'buy' THEN
        SELECT agent_id INTO v_agent_id FROM property_for_sale WHERE property_id = p_property_id AND buyer_id IS NULL;
    ELSEIF p_request_type = 'rent' THEN
        SELECT agent_id INTO v_agent_id FROM property_for_rent WHERE property_id = p_property_id AND buyer_id IS NULL AND end_date IS NULL LIMIT 1;
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid request type';
    END IF;

    IF v_agent_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Property is not available';
    END IF;

    SELECT COUNT(*) INTO v_exists
    FROM property_requests
    WHERE property_id = p_property_id AND buyer_id = p_buyer_id AND status = 'pending';

    IF v_exists > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Pending request already exists for this property';
    END IF;

    INSERT INTO property_requests(property_id, buyer_id, agent_id, request_type, status, request_date)
    VALUES (p_property_id, p_buyer_id, v_agent_id, p_request_type, 'pending', CURDATE());
END //
DELIMITER ;

DROP PROCEDURE IF EXISTS process_property_request;
DELIMITER //
CREATE PROCEDURE process_property_request(IN p_request_id INT, IN p_status VARCHAR(10))
BEGIN
    DECLARE v_property_id INT;
    DECLARE v_buyer_id INT;
    DECLARE v_request_type VARCHAR(10);
    DECLARE v_rental_id INT;

    SELECT property_id, buyer_id, request_type
    INTO v_property_id, v_buyer_id, v_request_type
    FROM property_requests
    WHERE request_id = p_request_id;

    IF v_property_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Request does not exist';
    END IF;

    IF p_status NOT IN ('approved', 'rejected') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Invalid status';
    END IF;

    UPDATE property_requests SET status = p_status WHERE request_id = p_request_id;

    IF p_status = 'approved' THEN
        IF v_request_type = 'buy' THEN
            CALL buy_property(v_property_id, v_buyer_id);
        ELSEIF v_request_type = 'rent' THEN
            SELECT rental_id INTO v_rental_id
            FROM property_for_rent
            WHERE property_id = v_property_id AND buyer_id IS NULL AND end_date IS NULL
            ORDER BY rental_id ASC LIMIT 1;
            CALL rent_property(v_rental_id, v_buyer_id);
        END IF;
    END IF;
END //
DELIMITER ;