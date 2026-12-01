import express from 'express';

import { showHomePage } from './controllers/index.js';
import {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm,
    organizationValidation
} from './controllers/organizations.js';
import {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    projectValidation,
    showEditProjectCategoriesForm,
    processEditProjectCategoriesForm
} from './controllers/projects.js';
import {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation
} from './controllers/categories.js';
import {
    showVolunteeringPage,
    processAddVolunteerForm,
    processRemoveVolunteerForm
} from './controllers/volunteers.js';
import { testErrorPage } from './controllers/errors.js';
import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsersPage
} from './controllers/users.js';

const router = express.Router();

const requireAdmin = [requireLogin, requireRole('admin')];

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showProjectsPage);
router.get('/categories', showCategoriesPage);

router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/category/:id', showCategoryDetailsPage);

router.get('/new-organization', requireAdmin, showNewOrganizationForm);
router.post('/new-organization', requireAdmin, organizationValidation, processNewOrganizationForm);
router.get('/edit-organization/:id', requireAdmin, showEditOrganizationForm);
router.post('/edit-organization/:id', requireAdmin, organizationValidation, processEditOrganizationForm);

router.get('/new-project', requireAdmin, showNewProjectForm);
router.post('/new-project', requireAdmin, projectValidation, processNewProjectForm);
router.get('/edit-project/:id', requireAdmin, showEditProjectForm);
router.post('/edit-project/:id', requireAdmin, projectValidation, processEditProjectForm);

router.get('/edit-project-categories/:id', requireAdmin, showEditProjectCategoriesForm);
router.post('/edit-project-categories/:id', requireAdmin, processEditProjectCategoriesForm);

router.get('/new-category', requireAdmin, showNewCategoryForm);
router.post('/new-category', requireAdmin, categoryValidation, processNewCategoryForm);
router.get('/edit-category/:id', requireAdmin, showEditCategoryForm);
router.post('/edit-category/:id', requireAdmin, categoryValidation, processEditCategoryForm);

router.get('/volunteering', requireLogin, showVolunteeringPage);
router.post('/add-volunteer/:id', requireLogin, processAddVolunteerForm);
router.post('/remove-volunteer/:id', requireLogin, processRemoveVolunteerForm);

router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);

router.get('/dashboard', requireLogin, showDashboard);
router.get('/users', requireAdmin, showUsersPage);

router.get('/test-error', testErrorPage);

export default router;
