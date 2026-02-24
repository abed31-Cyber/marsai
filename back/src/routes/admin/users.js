import express from 'express';
import validateRequest from '../../middleware/validate.js';
import { Op, db, idParams } from './_shared.js';

const {
  sequelize,
  Annotation,
  Comments,
  ComiteList,
  ComiteListItem,
  DirectorProfil,
  Film,
  FilmAssignment,
  FilmRating,
  JuryProfile,
  ModificationRequest,
  Notification,
  User,
  UserYoutubeOAuth,
} = db;

const router = express.Router();

const DELETABLE_ROLES = new Set(['comite', 'jury', 'director', 'realisateur']);

const normalizeRole = (value) => String(value ?? '').trim().toLowerCase();

router.delete('/users/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    const targetUserId = Number(req.params.id);
    const adminUserId = Number(req.adminUser?.id);

    if (!Number.isFinite(targetUserId) || targetUserId <= 0) {
      return res.status(400).json({ error: 'INVALID_USER_ID', message: 'invalid user id' });
    }

    if (targetUserId === adminUserId) {
      return res.status(403).json({
        error: 'SELF_DELETE_FORBIDDEN',
        message: 'admin cannot delete own account from this endpoint',
      });
    }

    const targetUser = await User.findByPk(targetUserId, {
      attributes: ['id', 'email', 'role'],
    });

    if (!targetUser) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'user not found' });
    }

    const targetRole = normalizeRole(targetUser.role);
    if (targetRole === 'admin') {
      return res.status(403).json({
        error: 'ADMIN_DELETE_FORBIDDEN',
        message: 'cannot delete admin user',
      });
    }

    if (!DELETABLE_ROLES.has(targetRole)) {
      return res.status(403).json({
        error: 'ROLE_NOT_ALLOWED',
        message: 'only comite/jury/director/realisateur users can be deleted',
      });
    }

    const cleanup = await sequelize.transaction(async (transaction) => {
      const ownedLists = await ComiteList.findAll({
        where: { user_id: targetUserId },
        attributes: ['id'],
        transaction,
      });
      const ownedListIds = ownedLists.map((item) => item.id);

      const listItemOrConditions = [{ comite_member_id: targetUserId }];
      if (ownedListIds.length) {
        listItemOrConditions.push({ list_id: { [Op.in]: ownedListIds } });
      }

      const deletedComiteListItems = await ComiteListItem.destroy({
        where: { [Op.or]: listItemOrConditions },
        transaction,
      });

      const deletedComiteLists = await ComiteList.destroy({
        where: { user_id: targetUserId },
        transaction,
      });

      const deletedAssignments = await FilmAssignment.destroy({
        where: { comite_member_id: targetUserId },
        transaction,
      });

      const deletedAnnotations = await Annotation.destroy({
        where: { comite_member_id: targetUserId },
        transaction,
      });

      const deletedComments = await Comments.destroy({
        where: { jury_user_id: targetUserId },
        force: true,
        transaction,
      });

      const deletedRatings = await FilmRating.destroy({
        where: { comite_member_id: targetUserId },
        force: true,
        transaction,
      });

      const deletedNotifications = await Notification.destroy({
        where: { user_id: targetUserId },
        transaction,
      });

      const deletedRequests = await ModificationRequest.destroy({
        where: { requester_user_id: targetUserId },
        transaction,
      });

      const [nulledReviewedBy] = await ModificationRequest.update(
        { reviewed_by_user_id: null },
        {
          where: { reviewed_by_user_id: targetUserId },
          transaction,
        }
      );

      const deletedDirectorProfile = await DirectorProfil.destroy({
        where: { user_id: targetUserId },
        transaction,
      });

      const deletedJuryProfile = await JuryProfile.destroy({
        where: { user_id: targetUserId },
        transaction,
      });

      const deletedYoutubeOAuth = await UserYoutubeOAuth.destroy({
        where: { user_id: targetUserId },
        transaction,
      });

      const [updatedFilmsByUser] = await Film.update(
        { user_id: null },
        {
          where: { user_id: targetUserId },
          transaction,
        }
      );

      const [updatedFilmsByDirector] = await Film.update(
        { director_id: null },
        {
          where: { director_id: targetUserId },
          transaction,
        }
      );

      const deletedUsers = await User.destroy({
        where: { id: targetUserId },
        transaction,
      });

      if (!deletedUsers) {
        throw new Error('user delete failed');
      }

      return {
        deletedComiteListItems,
        deletedComiteLists,
        deletedAssignments,
        deletedAnnotations,
        deletedComments,
        deletedRatings,
        deletedNotifications,
        deletedRequests,
        nulledReviewedBy,
        deletedDirectorProfile,
        deletedJuryProfile,
        deletedYoutubeOAuth,
        updatedFilmsByUser,
        updatedFilmsByDirector,
      };
    });

    return res.status(200).json({
      ok: true,
      deleted_user: {
        id: targetUser.id,
        email: targetUser.email,
        role: targetUser.role,
      },
      cleanup,
    });
  } catch (error) {
    if (error?.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'FK_CONSTRAINT',
        message: error.message,
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

export default router;
