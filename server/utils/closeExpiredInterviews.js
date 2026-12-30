const Application = require("../models/Application");

const closeExpiredInterviews = async (now = new Date()) => {
	await Application.updateMany(
		{
			stage: "interview",
			interviewAt: { $exists: true, $ne: null },
			interviewClosedAt: { $exists: false },
			$expr: {
				$lte: [
					{
						$add: [
							"$interviewAt",
							{
								$multiply: [
									{ $ifNull: ["$interviewDurationMinutes", 60] },
									60_000,
								],
							},
						],
					},
					now,
				],
			},
		},
		{
			$set: { interviewClosedAt: now },
			$unset: { interviewAt: 1, interviewDetails: 1 },
		},
	);
};

module.exports = closeExpiredInterviews;
