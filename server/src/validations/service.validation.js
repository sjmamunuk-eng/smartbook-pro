import { body, validationResult } from "express-validator";

/**
 * Validation Rules
 */
export const validateService = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required.")
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters."),

  body("duration")
    .notEmpty()
    .withMessage("Duration is required.")
    .isInt({ min: 1 })
    .withMessage("Duration must be greater than 0."),

  body("price")
    .notEmpty()
    .withMessage("Price is required.")
    .isFloat({ min: 0.01 })
    .withMessage("Price must be greater than 0."),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Category must be between 2 and 50 characters."),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed.",
        errors: errors.array(),
      });
    }

    next();
  },
];