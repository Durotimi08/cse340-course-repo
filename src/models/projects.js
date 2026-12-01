import db from './db.js'

const getAllProjects = async() => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.location, p.project_date,
               o.organization_id, o.name AS organization_name
      FROM public.project p
      JOIN public.organization o ON p.organization_id = o.organization_id
      ORDER BY p.project_date;
    `;

    const result = await db.query(query);

    return result.rows;
}

const getProjectsByOrganizationId = async(organizationId) => {
    const query = `
        SELECT p.project_id, p.organization_id, p.title, p.description,
               p.location, p.project_date
      FROM public.project p
      WHERE p.organization_id = $1
      ORDER BY p.project_date;
    `;

    const queryParams = [organizationId];

    const result = await db.query(query, queryParams);

    return result.rows;
}

const getUpcomingProjects = async(numberOfProjects) => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.location, p.project_date,
               o.organization_id, o.name AS organization_name
      FROM public.project p
      JOIN public.organization o ON p.organization_id = o.organization_id
      WHERE p.project_date >= CURRENT_DATE
      ORDER BY p.project_date
      LIMIT $1;
    `;

    const queryParams = [numberOfProjects];

    const result = await db.query(query, queryParams);

    return result.rows;
}

const getProjectDetails = async(projectId) => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.location, p.project_date,
               o.organization_id, o.name AS organization_name
      FROM public.project p
      JOIN public.organization o ON p.organization_id = o.organization_id
      WHERE p.project_id = $1;
    `;

    const queryParams = [projectId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0 ? result.rows[0] : null;
}

const getProjectsByCategoryId = async(categoryId) => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.location, p.project_date,
               o.organization_id, o.name AS organization_name
      FROM public.project p
      JOIN public.organization o ON p.organization_id = o.organization_id
      JOIN public.project_category pc ON p.project_id = pc.project_id
      WHERE pc.category_id = $1
      ORDER BY p.project_date;
    `;

    const queryParams = [categoryId];

    const result = await db.query(query, queryParams);

    return result.rows;
}

const createProject = async(organizationId, title, description, location, projectDate) => {
    const query = `
        INSERT INTO public.project (organization_id, title, description, location, project_date)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

    const queryParams = [organizationId, title, description, location, projectDate];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create service project');
    }

    return result.rows[0].project_id;
}

const updateProject = async(projectId, organizationId, title, description, location, projectDate) => {
    const query = `
        UPDATE public.project
      SET organization_id = $2, title = $3, description = $4, location = $5, project_date = $6
      WHERE project_id = $1
      RETURNING project_id;
    `;

    const queryParams = [projectId, organizationId, title, description, location, projectDate];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to update service project');
    }

    return result.rows[0].project_id;
}

const getProjectCategoryIds = async(projectId) => {
    const query = `
        SELECT category_id
      FROM public.project_category
      WHERE project_id = $1;
    `;

    const queryParams = [projectId];

    const result = await db.query(query, queryParams);

    return result.rows.map((row) => row.category_id);
}

const updateProjectCategories = async(projectId, categoryIds) => {
    const deleteQuery = `
        DELETE FROM public.project_category
      WHERE project_id = $1;
    `;

    await db.query(deleteQuery, [projectId]);

    const insertQuery = `
        INSERT INTO public.project_category (project_id, category_id)
      VALUES ($1, $2);
    `;

    for (const categoryId of categoryIds) {
        await db.query(insertQuery, [projectId, categoryId]);
    }
}

export {getAllProjects, getProjectsByOrganizationId, getUpcomingProjects, getProjectDetails, getProjectsByCategoryId, createProject, updateProject, getProjectCategoryIds, updateProjectCategories}
