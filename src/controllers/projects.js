import { body, validationResult } from 'express-validator';
import { getUpcomingProjects, getProjectDetails, createProject, updateProject, getProjectCategoryIds, updateProjectCategories } from '../models/projects.js';
import { getCategoriesByProjectId, getAllCategories } from '../models/categories.js';
import { getAllOrganizations } from '../models/organizations.js';
import { isProjectVolunteer } from '../models/volunteers.js';

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required')
        .isLength({ min: 3, max: 150 })
        .withMessage('Project title must be between 3 and 150 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required')
        .isLength({ max: 500 })
        .withMessage('Project description cannot exceed 500 characters'),
    body('location')
        .trim()
        .notEmpty()
        .withMessage('Project location is required')
        .isLength({ max: 255 })
        .withMessage('Project location cannot exceed 255 characters'),
    body('projectDate')
        .notEmpty()
        .withMessage('Project date is required')
        .isISO8601()
        .withMessage('Please provide a valid project date'),
    body('organizationId')
        .notEmpty()
        .withMessage('Please choose a partner organization')
        .isInt()
        .withMessage('Please choose a valid partner organization')
];

const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, projects });
};

const showProjectDetailsPage = async (req, res, next) => {
    const projectId = req.params.id;

    if (!/^\d+$/.test(projectId)) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const projectDetails = await getProjectDetails(projectId);

    if (!projectDetails) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const categories = await getCategoriesByProjectId(projectId);
    const title = projectDetails.title;
    let isVolunteer = false;

    if (req.session.user) {
        isVolunteer = await isProjectVolunteer(req.session.user.user_id, projectId);
    }

    res.render('project', { title, projectDetails, categories, isVolunteer });
};

const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();
    const title = 'Add New Service Project';

    res.render('new-project', { title, organizations });
};

const processNewProjectForm = async (req, res) => {
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const { organizationId, title, description, location, projectDate } = req.body;

    const projectId = await createProject(organizationId, title, description, location, projectDate);

    req.flash('success', 'Service project added successfully!');

    res.redirect(`/project/${projectId}`);
};

const showEditProjectForm = async (req, res, next) => {
    const projectId = req.params.id;

    if (!/^\d+$/.test(projectId)) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const projectDetails = await getProjectDetails(projectId);

    if (!projectDetails) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const organizations = await getAllOrganizations();
    const title = 'Edit Service Project';

    res.render('edit-project', { title, projectDetails, organizations });
};

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${projectId}`);
    }

    const { organizationId, title, description, location, projectDate } = req.body;

    await updateProject(projectId, organizationId, title, description, location, projectDate);

    req.flash('success', 'Service project updated successfully!');

    res.redirect(`/project/${projectId}`);
};

const showEditProjectCategoriesForm = async (req, res, next) => {
    const projectId = req.params.id;

    if (!/^\d+$/.test(projectId)) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const projectDetails = await getProjectDetails(projectId);

    if (!projectDetails) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const categories = await getAllCategories();
    const assignedCategoryIds = await getProjectCategoryIds(projectId);
    const title = 'Assign Categories';

    res.render('edit-project-categories', { title, projectDetails, categories, assignedCategoryIds });
};

const processEditProjectCategoriesForm = async (req, res, next) => {
    const projectId = req.params.id;

    if (!/^\d+$/.test(projectId)) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const projectDetails = await getProjectDetails(projectId);

    if (!projectDetails) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    const submittedIds = req.body.categoryIds;
    let selectedIds = [];

    if (Array.isArray(submittedIds)) {
        selectedIds = submittedIds;
    } else if (submittedIds !== undefined) {
        selectedIds = [submittedIds];
    }

    const categories = await getAllCategories();
    const validIds = categories.map((category) => category.category_id);
    const categoryIds = selectedIds
        .filter((id) => /^\d+$/.test(id))
        .map((id) => Number(id))
        .filter((id) => validIds.includes(id));

    await updateProjectCategories(projectId, categoryIds);

    req.flash('success', 'Category assignments updated successfully!');

    res.redirect(`/project/${projectId}`);
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    projectValidation,
    showEditProjectCategoriesForm,
    processEditProjectCategoriesForm
};
