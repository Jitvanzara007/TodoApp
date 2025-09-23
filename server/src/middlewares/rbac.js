// Role-based access control middleware
const permit = (...allowedRoles) => {
    return (req, res, next) => {
        const user = req.user;

        if (!user) {
            return res.status(401).json({
                message: 'Unauthorized'
            });
        }

        if (!allowedRoles.includes(user.role)) {
            return res.status(403).json({
                message: 'Forbidden: insufficient privileges'
            });
        }

        next();
    };
};

// Check if user owns the resource or is admin
const checkOwnership = (resourceUserIdField = 'user') => {
    return (req, res, next) => {
        const user = req.user;
        const resourceUserId = req.params.userId || req.body[resourceUserIdField];

        // Admin can access all resources
        if (user.role === 'admin') {
            return next();
        }

        // User can only access their own resources
        if (
            resourceUserId &&
            user._id.toString() === resourceUserId.toString()
        ) {
            return next();
        }

        return res.status(403).json({
            message: 'Access denied: You can only access your own resources'
        });
    };
};

// Admin only middleware
const adminOnly = permit('admin');

// User or Admin middleware
const userOrAdmin = permit('user', 'admin');

module.exports = {
    permit,
    checkOwnership,
    adminOnly,
    userOrAdmin
};