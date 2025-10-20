export const fetchClassesForTeacher = async (teacherId) => {
    try {
      const res = await fetch(`http://localhost:3000/api/class/${teacherId}`);
      if (!res.ok) throw new Error("Failed to fetch classes");
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return [];
    }
  };
  