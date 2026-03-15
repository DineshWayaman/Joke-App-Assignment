CREATE TABLE IF NOT EXISTS types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS jokes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setup TEXT NOT NULL,
  punchline TEXT NOT NULL,
  type_id INT NOT NULL,
  CONSTRAINT fk_jokes_type FOREIGN KEY (type_id) REFERENCES types(id)
);

INSERT IGNORE INTO types (name) VALUES
  ('general'),
  ('dad'),
  ('programming');

INSERT INTO jokes (setup, punchline, type_id)
SELECT 'Why did the scarecrow win an award?', 'Because he was outstanding in his field!', t.id
FROM types t WHERE t.name = 'general'
AND NOT EXISTS (
  SELECT 1 FROM jokes j WHERE j.setup = 'Why did the scarecrow win an award?'
);

INSERT INTO jokes (setup, punchline, type_id)
SELECT 'I used to hate facial hair...', 'But then it grew on me.', t.id
FROM types t WHERE t.name = 'dad'
AND NOT EXISTS (
  SELECT 1 FROM jokes j WHERE j.setup = 'I used to hate facial hair...'
);

INSERT INTO jokes (setup, punchline, type_id)
SELECT 'Why do programmers prefer dark mode?', 'Because light attracts bugs.', t.id
FROM types t WHERE t.name = 'programming'
AND NOT EXISTS (
  SELECT 1 FROM jokes j WHERE j.setup = 'Why do programmers prefer dark mode?'
);
