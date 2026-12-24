package hu.kirdev.szaunaweb.user

import com.fasterxml.jackson.annotation.JsonIgnore
import hu.kirdev.szaunaweb.opening.OpeningBookingEntity
import jakarta.validation.constraints.AssertTrue
import jakarta.validation.constraints.Size
import org.jetbrains.annotations.NotNull
import java.time.Instant
import java.time.LocalDateTime
import java.util.UUID

data class BalanceHistoryResponse(
    val publicId: UUID,
    val type: BalanceChangeType,
    val valueChange: Int,
    val balanceAfter: Int,
    val message: String?,
    val createdAt: Instant,
    val user: BalanceHistoryUserDto,
    val createdBy: BalanceHistoryCreatedByDto,
    val booking: BalanceHistoryBookingDto?
){
    constructor(balance: BalanceHistoryEntity):this(
        publicId = balance.publicId!!,
        type = balance.type,
        valueChange = balance.valueChange,
        balanceAfter = balance.balanceAfter,
        message = balance.message,
        createdAt = balance.createdAt,
        user = BalanceHistoryUserDto(balance.user),
        createdBy = BalanceHistoryCreatedByDto(balance.createdBy),
        booking = BalanceHistoryBookingDto(balance.booking),
    )
}

data class BalanceHistoryUserDto(
    val publicId: UUID,
    val displayName: String,
    val email: String,
){
    constructor(user: UserEntity):this(
        publicId = user.publicId!!,
        displayName = user.displayName,
        email = user.email,
    )
}

data class BalanceHistoryCreatedByDto(
    val publicId: UUID,
    val displayName: String,
){
    constructor(user: UserEntity):this(
        publicId = user.publicId!!,
        displayName = user.displayName
    )
}

data class BalanceHistoryBookingDto(
    val publicId: UUID?,
    val typeName: String?,
    val intervalStart: LocalDateTime?,
    val intervalEnd: LocalDateTime?,
) {
    constructor(booking: OpeningBookingEntity?) : this(
        publicId = booking?.publicId,
        typeName = booking?.openingInterval?.opening?.openingType?.name,
        intervalStart = booking?.openingInterval?.intervalStart,
        intervalEnd = booking?.openingInterval?.intervalEnd
    )
}

data class BalanceChangeRequest(
    @field:NotNull
    val userId: UUID,
    @field:NotNull
    val type: BalanceChangeType,
    @field:NotNull
    val valueChange: Int,
    @field:Size(max = 255)
    val message: String?,
) {
    @get:JsonIgnore
    @get:AssertTrue(message = "valueChange sign does not match the type")
    val isValueChangeValid: Boolean
        get() = when (type) {
            BalanceChangeType.DEPOSIT -> valueChange > 0
            BalanceChangeType.CHARGE -> valueChange < 0
            BalanceChangeType.ADJUSTMENT -> valueChange != 0
        }
}