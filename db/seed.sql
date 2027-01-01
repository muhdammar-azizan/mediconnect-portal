-- Dummy data only
INSERT INTO clinics (name) VALUES ('Klinik Sejahtera');

INSERT INTO clinics (name) VALUES ('Klinik Harmoni');

INSERT INTO providers (clinic_id, email, full_name, specialty, phone)
SELECT id, 'aisyah@example.com', 'Dr. Lim Wei Jian', 'Paediatrics', '012-0000001' FROM clinics WHERE name = 'Klinik Sejahtera';

INSERT INTO providers (clinic_id, email, full_name, specialty, phone)
SELECT id, 'kumar@example.com', 'Dr. Kumar Raj', 'Dermatology', '012-0000002' FROM clinics WHERE name = 'Klinik Harmoni';

INSERT INTO patients (clinic_id, email, full_name, date_of_birth, phone)
SELECT id, 'siti@example.com', 'Siti Hajar Abdullah', DATE '1995-04-12', '013-0000001' FROM clinics WHERE name = 'Klinik Sejahtera';

INSERT INTO patients (clinic_id, email, full_name, date_of_birth, phone)
SELECT id, 'lee@example.com', 'Lee Mei Ling', DATE '1988-11-03', '013-0000002' FROM clinics WHERE name = 'Klinik Sejahtera';
