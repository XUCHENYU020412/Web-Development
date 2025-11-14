package com.library.mapper;

import com.library.entity.BorrowRequest;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface BorrowRequestMapper {

    int insert(BorrowRequest request);

    BorrowRequest findById(@Param("id") Integer id);

    List<BorrowRequest> findByUserId(@Param("userId") Integer userId);

    List<BorrowRequest> findByStatus(@Param("status") String status);

    List<BorrowRequest> findAll();

    int update(BorrowRequest request);

    int countActiveBorrows(@Param("userId") Integer userId);

    List<BorrowRequest> findBorrowRecordsByUser(@Param("userId") Integer userId);

    int updateStatusByRelated(@Param("relatedId") Integer relatedId,
                              @Param("requestType") String requestType,
                              @Param("fromStatus") String fromStatus,
                              @Param("toStatus") String toStatus);

    int countByRelatedAndStatus(@Param("relatedId") Integer relatedId,
                                @Param("requestType") String requestType,
                                @Param("status") String status);

    List<BorrowRequest> findDueSoonBorrows(@Param("today") LocalDate today,
                                           @Param("tomorrow") LocalDate tomorrow);

    int markReminderSent(@Param("id") Integer id, @Param("sent") boolean sent);
}
