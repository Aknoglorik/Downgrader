import sqlite3

conn = sqlite3.connect("down_grader.db")
cur = conn.cursor()

cur.execute("SELECT COUNT(*) FROM item_template")
print("total:", cur.fetchone()[0])

cur.execute("SELECT COUNT(*) FROM item_template WHERE image_id IS NOT NULL AND image_id != ''")
print("with image_id:", cur.fetchone()[0])

cur.execute("SELECT skin_name, item_type, rarity, image_id FROM item_template LIMIT 5")
for row in cur.fetchall():
    print(row)

cur.execute("SELECT COUNT(*) FROM item_template WHERE skin_name LIKE '%Storm Camo%'")
print("storm camo rows:", cur.fetchone()[0])

cur.execute("SELECT COUNT(*) FROM item_template WHERE skin_name LIKE '%(Field-Tested)%'")
print("with exterior suffix:", cur.fetchone()[0])

conn.close()