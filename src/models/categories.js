import db from './db.js'

const getAllCategories = async() => {
    const query = `
        SELECT category_id, name
      FROM public.category
      ORDER BY name;
    `;

    const result = await db.query(query);

    return result.rows;
}

const getCategoryDetails = async(categoryId) => {
    const query = `
        SELECT category_id, name
      FROM public.category
      WHERE category_id = $1;
    `;

    const queryParams = [categoryId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0 ? result.rows[0] : null;
}

const getCategoriesByProjectId = async(projectId) => {
    const query = `
        SELECT c.category_id, c.name
      FROM public.category c
      JOIN public.project_category pc ON c.category_id = pc.category_id
      WHERE pc.project_id = $1
      ORDER BY c.name;
    `;

    const queryParams = [projectId];

    const result = await db.query(query, queryParams);

    return result.rows;
}

const createCategory = async(name) => {
    const query = `
        INSERT INTO public.category (name)
      VALUES ($1)
      RETURNING category_id;
    `;

    const queryParams = [name];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create category');
    }

    return result.rows[0].category_id;
}

const updateCategory = async(categoryId, name) => {
    const query = `
        UPDATE public.category
      SET name = $2
      WHERE category_id = $1
      RETURNING category_id;
    `;

    const queryParams = [categoryId, name];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to update category');
    }

    return result.rows[0].category_id;
}

export {getAllCategories, getCategoryDetails, getCategoriesByProjectId, createCategory, updateCategory}
