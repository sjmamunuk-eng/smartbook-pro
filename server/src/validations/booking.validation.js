import {
  body,
  param,
  query,
  validationResult,
} from "express-validator";

const bookingStatuses = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array(),
    });
  }

  next();
};

export const validateBookingId = [
  param("id")
    .notEmpty()
    .withMessage("Booking ID is required.")
    .isUUID()
    .withMessage("Booking ID must be a valid UUID."),

  handleValidationErrors,
];

export const validateCreateBooking = [
  body("serviceId")
    .notEmpty()
    .withMessage("Service ID is required.")
    .isUUID()
    .withMessage("Service ID must be a valid UUID."),

  body("slotId")
    .notEmpty()
    .withMessage("Slot ID is required.")
    .isUUID()
    .withMessage("Slot ID must be a valid UUID."),

  body("notes")
    .optional({ nullable: true })
    .isString()
    .withMessage("Notes must be text.")
    .trim()
    .isLength({ max: 1000 })
    .withMessage(
      "Notes cannot contain more than 1,000 characters."
    ),

  handleValidationErrors,
];

export const validateUpdateBooking = [
  body()
    .custom((value) => {
      const allowedFields = ["status", "notes"];
      const submittedFields = Object.keys(value);

      if (submittedFields.length === 0) {
        throw new Error(
          "Provide a status or notes value to update."
        );
      }

      const invalidFields = submittedFields.filter(
        (field) => !allowedFields.includes(field)
      );

      if (invalidFields.length > 0) {
        throw new Error(
          `Unsupported field(s): ${invalidFields.join(", ")}.`
        );
      }

      return true;
    }),

  body("status")
    .optional()
    .isIn(bookingStatuses)
    .withMessage(
      "Status must be PENDING, CONFIRMED, CANCELLED or COMPLETED."
    ),

  body("notes")
    .optional({ nullable: true })
    .isString()
    .withMessage("Notes must be text.")
    .trim()
    .isLength({ max: 1000 })
    .withMessage(
      "Notes cannot contain more than 1,000 characters."
    ),

  handleValidationErrors,
];

export const validateBookingQuery = [
  query("status")
    .optional()
    .isIn(bookingStatuses)
    .withMessage(
      "Status must be PENDING, CONFIRMED, CANCELLED or COMPLETED."
    ),

  query("serviceId")
    .optional()
    .isUUID()
    .withMessage("Service ID must be a valid UUID."),

  query("userId")
    .optional()
    .isUUID()
    .withMessage("User ID must be a valid UUID."),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage(
      "Limit must be an integer between 1 and 100."
    ),

  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be asc or desc."),

  handleValidationErrors,
];

export const validateMyBookingQuery = [
  query("status")
    .optional()
    .isIn(bookingStatuses)
    .withMessage(
      "Status must be PENDING, CONFIRMED, CANCELLED or COMPLETED."
    ),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer."),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage(
      "Limit must be an integer between 1 and 100."
    ),

  handleValidationErrors,
];