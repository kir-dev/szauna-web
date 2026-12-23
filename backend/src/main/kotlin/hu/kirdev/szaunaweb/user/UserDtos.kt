package hu.kirdev.szaunaweb.user

import io.jsonwebtoken.Claims
import org.jetbrains.annotations.NotNull
import java.time.Instant
import java.util.UUID

data class MeResponse(
    val email: String,
    val authSub: String,
    val publicId: String,
    val banReason: String,
    val banned: Boolean,
    val role: UserRole,
    val displayName: String
){
    constructor(claims: Claims): this(
        email = claims["email"] as String,
        authSub = claims["sub"] as String,
        publicId = claims["publicId"] as String,
        banReason = claims["banReason"] as String,
        banned = claims["banned"] as Boolean,
        role = UserRole.valueOf(claims["role"] as String),
        displayName = claims["displayName"] as String
    )
}


data class UserProfileDto(
    val publicId: UUID?,
    val authSub: String,
    val email: String,
    val displayName: String,
    val role: UserRole,
    val requestReminders: Boolean,
    val balance: Int,
    val isBanned: Boolean,
    val banReason: String?,
    val bannedBy: String?,
    val bannedAt: Instant?
){
    constructor(user: UserEntity): this(
        email = user.email,
        authSub = user.authSub,
        publicId = user.publicId,
        displayName = user.displayName,
        role = user.role,
        requestReminders = user.requestReminders,
        balance = user.balance,
        isBanned = user.isBanned,
        banReason = user.banReason,
        bannedBy = user.bannedBy?.displayName ?: "",
        bannedAt = user.bannedAt
    )
}

data class UpdateUserProfileDto(
    @field:NotNull
    val requestReminders: Boolean,
)

data class BanUserDto(
    val reason: String,
)