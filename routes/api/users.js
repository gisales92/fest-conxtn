const express = require("express");
const asyncHandler = require("express-async-handler");
const { Op } = require("sequelize");

const { User, Genre, Event, Post, Reply } = require("../../db/models");

const router = express.Router();

// shared 404 response for a user that doesn't exist
const userNotFound = (res, message = "Unable to find a User with that ID") => {
  res.status(404);
  return res.json({
    message,
    statusCode: 404,
  });
};

// a userId that isn't a whole number can't match a user, so answer 404 before querying
router.param("userId", (req, res, next, userId) =>
  /^\d+$/.test(userId) ? next() : userNotFound(res)
);

// get user details for the user with the given username
router.get(
  "/:username",
  asyncHandler(async function (req, res, next) {
    const username = req.params.username;
    const user = await User.findOne({
      where: {
        username: {
          [Op.eq]: username,
        },
      },
    });
    if (!user) {
      return userNotFound(res, "Unable to find a User with that user name");
    }
    delete user.dataValues.hashedPassword;
    delete user.dataValues.tokenId;
    res.status(200);
    return res.json({ ...user.dataValues });
  })
);

// get the genres subscribed to by the user with the given userId
router.get(
  "/:userId/genres",
  asyncHandler(async function (req, res, next) {
    const userId = req.params.userId;
    const user = await User.findByPk(userId, {
      include: Genre,
    });
    if (!user) return userNotFound(res);

    // got to remove extra data like createdAt, updatedAt, and the user_genre join table info
    const userGenres = user.Genres.map((genreObj) => {
      const genre = {};
      genre.id = genreObj.id;
      genre.type = genreObj.type;
      return genre;
    });
    res.status(200);
    return res.json({ genres: userGenres });
  })
);

// get the events RSVP'd to by the user with the given userId
router.get(
  "/:userId/events",
  asyncHandler(async function (req, res, next) {
    const userId = req.params.userId;
    const user = await User.findByPk(userId, {
      include: {
        model: Event,
        include: Genre,
      },
    });
    if (!user) return userNotFound(res);

    const userEvents = user.Events;
    const events = {
      going: [],
      interested: [],
    };
    // got to remove extra data like createdAt, updatedAt, extra genre info, and the extra user_events join table info as well as sort into going vs interested
    userEvents.forEach((eventObj) => {
      const attributes = [
        "id",
        "name",
        "url",
        "startDate",
        "endDate",
        "venueName",
        "address",
        "city",
        "state",
        "zipCode",
        "mainPicUrl",
        "description",
        "link",
      ];
      const event = {};
      attributes.forEach((key) => {
        event[key] = eventObj[key];
      });
      event.genre = eventObj.Genre.type;
      // using this to sort into proper rsvp categories, which is why we're including User_Events table in the query
      if (eventObj.User_Events.rsvpId === 1) {
        events.going.push(event);
      } else {
        events.interested.push(eventObj);
      }
    });
    res.status(200);
    return res.json({ events });
  })
);

// get the posts made by the user with the given userId
router.get(
  "/:userId/posts",
  asyncHandler(async function (req, res, next) {
    const userId = req.params.userId;
    // get the user's posts along with the event each was posted on
    const user = await User.findByPk(userId, {
      include: {
        model: Post,
        include: {
          model: Event,
          attributes: ["id", "name", "url", "mainPicUrl"],
        },
      },
    });
    if (!user) return userNotFound(res);

    const userPosts = user.Posts;
    const posts = [];
    userPosts.forEach((postObj) => {
      const post = {};
      post.id = postObj.id;
      post.user = {
        id: user.id,
        username: user.username,
        profilePicUrl: user.profilePicUrl,
      };
      post.event = postObj.Event;
      post.title = postObj.title;
      post.body = postObj.body;
      post.time = postObj.createdAt;
      posts.push(post);
    });
    res.status(200);
    return res.json({ posts });
  })
);

// get the replies made by the user with the given userId
router.get(
  "/:userId/replies",
  asyncHandler(async function (req, res, next) {
    const userId = req.params.userId;
    // get the user's replies along with the post and event each belongs to
    const user = await User.findByPk(userId, {
      include: {
        model: Reply,
        include: {
          model: Post,
          include: {
            model: Event,
          },
        },
      },
    });
    if (!user) return userNotFound(res);

    const userReplies = user.Replies;
    const replies = [];
    userReplies.forEach((replyObj) => {
      const reply = {};
      reply.id = replyObj.id;
      reply.user = {
        id: user.id,
        username: user.username,
        profilePicUrl: user.profilePicUrl,
      };
      reply.post = replyObj.Post;
      reply.body = replyObj.body;
      reply.time = replyObj.createdAt;
      replies.push(reply);
    });
    res.status(200);
    return res.json({ replies });
  })
);

module.exports = router;
