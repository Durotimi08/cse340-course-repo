import db from './db.js'

const addVolunteer = async(userId, projectId) => {
    const query = `
        INSERT INTO public.volunteer (user_id, project_id)
      VALUES ($1, $2)
      ON CONFLICT (user_id, project_id) DO NOTHING;
    `;

    const queryParams = [userId, projectId];

    await db.query(query, queryParams);
}

const removeVolunteer = async(userId, projectId) => {
    const query = `
        DELETE FROM public.volunteer
      WHERE user_id = $1 AND project_id = $2;
    `;

    const queryParams = [userId, projectId];

    await db.query(query, queryParams);
}

const getProjectsByVolunteer = async(userId) => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.location, p.project_date,
               o.organization_id, o.name AS organization_name
      FROM public.volunteer v
      JOIN public.project p ON v.project_id = p.project_id
      JOIN public.organization o ON p.organization_id = o.organization_id
      WHERE v.user_id = $1
      ORDER BY p.project_date;
    `;

    const queryParams = [userId];

    const result = await db.query(query, queryParams);

    return result.rows;
}

const isProjectVolunteer = async(userId, projectId) => {
    const query = `
        SELECT 1
      FROM public.volunteer
      WHERE user_id = $1 AND project_id = $2;
    `;

    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
}

export {addVolunteer, removeVolunteer, getProjectsByVolunteer, isProjectVolunteer}
