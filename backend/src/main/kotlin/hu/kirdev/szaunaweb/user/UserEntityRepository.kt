package hu.kirdev.szaunaweb.user

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.EntityGraph
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import java.util.UUID

interface UserEntityRepository : JpaRepository<UserEntity, Long> {

    @EntityGraph(attributePaths = ["bannedBy"])
    fun findByAuthSub(auth: String): UserEntity?

    fun findByPublicId(userId: UUID): UserEntity?

    @EntityGraph(attributePaths = ["bannedBy"])
    @Query(
        """
        SELECT u FROM UserEntity u
        WHERE (:search IS NULL
               OR LOWER(u.displayName) LIKE :search ESCAPE '\'
               OR LOWER(u.email) LIKE :search ESCAPE '\')
          AND (:role IS NULL OR u.role = :role)
          AND (:banned IS NULL OR u.isBanned = :banned)
        """
    )
    fun search(
        @Param("search") search: String?,
        @Param("role") role: UserRole?,
        @Param("banned") banned: Boolean?,
        pageable: Pageable
    ): Page<UserEntity>



}