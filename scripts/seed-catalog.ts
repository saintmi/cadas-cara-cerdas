import { pool } from "../src/lib/database";

try {
  await pool.query(
    `INSERT INTO cadas.subjects(code,name,is_active)
     VALUES('MAT','Matematika',true)
     ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,is_active=true`,
  );
  await pool.query(
    `INSERT INTO cadas.programs(code,name,program_type,is_active)
     VALUES('REGULAR','Program Reguler','regular',true)
     ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,is_active=true`,
  );

  for (const [educationLevel, grades] of [
    ["SD", [4, 5, 6]],
    ["SMP", [7, 8, 9]],
  ] as const) {
    for (const grade of grades) {
      await pool.query(
        `INSERT INTO cadas.academic_levels(education_level,grade)
         VALUES($1,$2) ON CONFLICT(education_level,grade) DO NOTHING`,
        [educationLevel, grade],
      );
    }
  }
  console.log("CADAS pilot catalog seeded: Mathematics, Regular program, SD 4–6, SMP 7–9.");
} finally {
  await pool.end();
}
