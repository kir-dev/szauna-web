package hu.kirdev.szaunaweb.user

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.domain.Specification
import org.springframework.data.jpa.repository.EntityGraph
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.JpaSpecificationExecutor

interface BalanceHistoryEntityRepository :
    JpaRepository<BalanceHistoryEntity, Long>,
    JpaSpecificationExecutor<BalanceHistoryEntity> {

    @EntityGraph(
        attributePaths = [
            "user",
            "createdBy",
            "booking.openingInterval.opening.openingType",
        ]
    )
    override fun findAll(
        spec: Specification<BalanceHistoryEntity>,
        pageable: Pageable,
    ): Page<BalanceHistoryEntity>

    fun user(user: UserEntity): MutableList<BalanceHistoryEntity>
}