package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.config.JwtService
import hu.kirdev.szaunaweb.exception.JwtException
import hu.kirdev.szaunaweb.exception.UserAuthorityException
import hu.kirdev.szaunaweb.exception.UserNotFoundException
import io.jsonwebtoken.Claims
import jakarta.servlet.http.HttpServletRequest
import org.springframework.beans.factory.annotation.Value
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.*

@Service
class UserService(
    private val userEntityRepository: UserEntityRepository,
    private val jwtService: JwtService,
    @Value("\${szaunaWeb.jwt.authTokenCookieName}")
    private val cookieName: String,
) {

    fun findByPublicId(userId: UUID): UserEntity {
        return userEntityRepository.findByPublicId(userId)
            ?: throw UserNotFoundException("User not found with id $userId")
    }

    fun findByAuthSub(authSub: String): UserEntity {
        return userEntityRepository.findByAuthSub(authSub)
            ?: throw UserNotFoundException("User not found with authSub $authSub")
    }

    fun me(request: HttpServletRequest): MeResponse {
        val authCookie = request.cookies?.firstOrNull { it.name == cookieName }
        if (authCookie == null) throw JwtException("User token is missing!")
        val claims: Claims =
            jwtService.getClaims(authCookie.value) ?: throw JwtException("User token claims are missing!")
        return MeResponse(claims)
    }

    @Transactional(readOnly = true)
    fun getUserProfile(authSub: String?): UserProfileDto {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        val user = findByAuthSub(authSub)

        return UserProfileDto(user);
    }

    @Transactional(readOnly = false)
    fun editUserProfile(authSub: String?, dto: UpdateUserProfileDto): UserProfileDto {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        var user = findByAuthSub(authSub)

        if (user.requestReminders != dto.requestReminders) {
            user.requestReminders = dto.requestReminders
            user = userEntityRepository.save(user)
        }

        return UserProfileDto(user)
    }

    @Transactional(readOnly = true)
    fun getUsers(
        search: String?,
        role: UserRole?,
        banned: Boolean?,
        pageable: Pageable,
        authSub: String?,
    ): Page<UserProfileDto> {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        val users = userEntityRepository.search(toLikePattern(search), role, banned, pageable)

        return users.map {
            UserProfileDto(it)
        }
    }

    private fun toLikePattern(raw: String?): String? {
        val trimmed = raw?.trim()?.lowercase()
        if (trimmed.isNullOrEmpty()) return null
        val escaped = trimmed
            .replace("\\", "\\\\")
            .replace("%", "\\%")
            .replace("_", "\\_")
        return "%$escaped%"
    }

    @Transactional(readOnly = false)
    fun banUser(authSub: String?, dto: BanUserDto, publicId: UUID): UserProfileDto {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        val bannedBy = findByAuthSub(authSub)

        if (bannedBy.role != UserRole.ADMIN) {
            throw UserAuthorityException("You do not have permission to ban!")
        }

        val user = findByPublicId(publicId)

        user.bannedAt = Instant.now()
        user.bannedBy = bannedBy
        user.isBanned = true
        user.banReason = dto.reason

        val savedUser = userEntityRepository.save(user)

        return UserProfileDto(savedUser)
    }

    @Transactional(readOnly = false)
    fun unbanUser(publicId: UUID, authSub: String?): UserProfileDto {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")
        val adminUser = findByAuthSub(authSub)
        if (adminUser.role != UserRole.ADMIN) {
            throw UserAuthorityException("You do not have permission to unban!")
        }
        val user = findByPublicId(publicId)
        user.isBanned = false
        user.bannedBy = null
        user.banReason = null
        user.bannedAt = null

        val savedUser = userEntityRepository.save(user)
        return UserProfileDto(savedUser)
    }

}