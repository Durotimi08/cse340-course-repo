import bcrypt from 'bcrypt';
import { createUser, authenticateUser, getAllUsers } from '../models/users.js';
import { getProjectsByVolunteer } from '../models/volunteers.js';

const saltRounds = 10;

const showUserRegistrationForm = async (req, res) => {
    const title = 'Register';

    res.render('register', { title });
};

const processUserRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        const passwordHash = await bcrypt.hash(password, saltRounds);

        await createUser(name, email, passwordHash);

        req.flash('success', 'Your account was created. Please log in.');

        res.redirect('/login');
    } catch (error) {
        if (error.code === '23505') {
            req.flash('error', 'An account with that email already exists.');
        } else {
            req.flash('error', 'We could not create your account. Please try again.');
        }

        res.redirect('/register');
    }
};

const showLoginForm = async (req, res) => {
    const title = 'Log In';

    res.render('login', { title });
};

const processLoginForm = async (req, res) => {
    const { email, password } = req.body;

    const user = await authenticateUser(email, password);

    if (user) {
        req.session.user = user;

        req.flash('success', 'You are now logged in.');

        console.log('Logged in user:', user);

        return res.redirect('/dashboard');
    }

    req.flash('error', 'The email or password you entered is incorrect.');

    res.redirect('/login');
};

const processLogout = async (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};

const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please log in to view that page.');

        return res.redirect('/login');
    }

    next();
};

const requireRole = (roleName) => {
    return (req, res, next) => {
        if (!req.session.user) {
            req.flash('error', 'Please log in to view that page.');

            return res.redirect('/login');
        }

        if (req.session.user.role_name !== roleName) {
            req.flash('error', 'You do not have permission to view that page.');

            return res.redirect('/dashboard');
        }

        next();
    };
};

const showDashboard = async (req, res) => {
    const { name, email } = req.session.user;
    const title = 'Dashboard';
    const volunteerProjects = await getProjectsByVolunteer(req.session.user.user_id);

    res.render('dashboard', { title, name, email, volunteerProjects });
};

const showUsersPage = async (req, res) => {
    const users = await getAllUsers();
    const title = 'Registered Users';

    res.render('users', { title, users });
};

export {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    requireRole,
    showDashboard,
    showUsersPage
};
