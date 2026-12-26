const express = require('express');
const controller = require('../controllers/questionController');

const router = express.Router();

router.route('/').get(controller.listQuestions).post(controller.createQuestion);

router.post('/reschedule', controller.rescheduleForInterview);

router
  .route('/:id')
  .get(controller.getQuestion)
  .patch(controller.updateQuestion)
  .delete(controller.deleteQuestion);

router.post('/:id/reviews', controller.reviewQuestion);

module.exports = router;
