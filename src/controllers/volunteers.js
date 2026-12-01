import { addVolunteer, removeVolunteer } from '../models/volunteers.js';
import { getProjectDetails } from '../models/projects.js';

const processAddVolunteerForm = async (req, res, next) => {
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

    await addVolunteer(req.session.user.user_id, projectId);

    req.flash('success', 'You have volunteered for this service project!');

    res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteerForm = async (req, res, next) => {
    const projectId = req.params.id;

    if (!/^\d+$/.test(projectId)) {
        const err = new Error('Page Not Found');
        err.status = 404;
        return next(err);
    }

    await removeVolunteer(req.session.user.user_id, projectId);

    req.flash('success', 'You are no longer volunteering for this service project.');

    res.redirect(req.query.from === 'dashboard' ? '/dashboard' : `/project/${projectId}`);
};

export { processAddVolunteerForm, processRemoveVolunteerForm };
