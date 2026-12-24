package hu.kirdev.szaunaweb.user

import hu.kirdev.szaunaweb.exception.UserAuthorityException
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.domain.Specification
import org.springframework.stereotype.Service
import java.time.Instant
import java.util.UUID

@Service
class BalanceHistoryService(
    private val userService: UserService,
    private val balanceHistoryEntityRepository: BalanceHistoryEntityRepository
) {

    fun myBalance(
        authSub: String?,
        pageable: Pageable,
        type: BalanceChangeType?,
        from: Instant?,
        to: Instant?
    ): Page<BalanceHistoryResponse> {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        val user = userService.findByAuthSub(authSub)

        val balanceHistory = balanceHistoryEntityRepository.findAll(
            balanceHistoryFilter(authSub, null, type, from, to),
            pageable
        ).map { BalanceHistoryResponse(it) }

        return balanceHistory
    }

    fun balanceHistoryForAdmins(
        authSub: String?,
        pageable: Pageable,
        type: BalanceChangeType?,
        from: Instant?,
        to: Instant?,
        userId: UUID?
    ): Page<BalanceHistoryResponse> {
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")

        val user = userService.findByAuthSub(authSub)

        val hasPermission = user.role != UserRole.USER

        if (!hasPermission) throw UserAuthorityException("Do not have enough permissions to do that!")

        val balanceHistory = balanceHistoryEntityRepository.findAll(
            balanceHistoryFilter(null, userId, type, from, to),
            pageable
        ).map { BalanceHistoryResponse(it) }

        return balanceHistory
    }

    fun balanceHistoryFilter(
        authSub: String? = null,
        userId: UUID? = null,
        type: BalanceChangeType? = null,
        from: Instant? = null,
        to: Instant? = null
    ): Specification<BalanceHistoryEntity> {
        println("FILTER authSub=$authSub userId=$userId type=$type from=$from to=$to")

        return Specification { root, _, cb ->
            val user = root.get<UserEntity>("user")
            val predicates = listOfNotNull(
                authSub?.let { cb.equal(user.get<String>("authSub"), it) },
                userId?.let { cb.equal(user.get<UUID>("publicId"), it) },
                type?.let { cb.equal(root.get<BalanceChangeType>("type"), it) },
                from?.let { cb.greaterThanOrEqualTo(root.get<Instant>("createdAt"), it) },
                to?.let { cb.lessThan(root.get<Instant>("createdAt"), it) },
            )
            cb.and(*predicates.toTypedArray())
        }
    }

    fun changeBalance(authSub: String?, dto: BalanceChangeRequest): BalanceHistoryResponse{
        if (authSub == null) throw UserAuthorityException("The authSub is missing!")
        val createdBy = userService.findByAuthSub(authSub)
        val user = userService.findByPublicId(dto.userId)

        user.balance += dto.valueChange

        val saved = balanceHistoryEntityRepository.save(
            BalanceHistoryEntity(
                type = dto.type,
                valueChange = dto.valueChange,
                balanceAfter = user.balance,
                message = dto.message,
                createdBy = createdBy,
                booking = null,
                user = user
            )
        )

        return BalanceHistoryResponse(saved)

    }
}