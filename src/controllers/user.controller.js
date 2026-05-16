/**
 * @route   GET /api/users/me
 * @desc    Get the currently authenticated user's profile
 * @access  Private (Bearer token required)
 */
exports.getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user: req.user,
      },
    });
  } catch (err) {
    next(err);
  }
};
