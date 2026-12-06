package com.student.studentlifemanager.repository;

import com.student.studentlifemanager.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Integer> {

    List<Note> findByUserId(int userId);

    List<Note> findByUserIdAndTitleContainingIgnoreCase(
            int userId, String title);

    List<Note> findByUserIdAndSubjectContainingIgnoreCase(
            int userId, String subject);
}