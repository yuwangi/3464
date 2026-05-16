package com.longmao.timer.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.longmao.timer.entity.SysUser;
import com.longmao.timer.entity.WorkRecord;
import com.longmao.timer.mapper.SysUserMapper;
import com.longmao.timer.mapper.WorkRecordMapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/records")
@CrossOrigin(origins = "*")
public class WorkRecordController {

    @Autowired
    private WorkRecordMapper workRecordMapper;

    @Autowired
    private SysUserMapper sysUserMapper;

    private SysUser getCurrentUser() {
        String username = (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>().eq(SysUser::getUsername, username));
    }

    @GetMapping
    public List<WorkRecord> getAllRecords() {
        SysUser user = getCurrentUser();
        if ("ADMIN".equals(user.getRole())) {
            return workRecordMapper.selectList(null);
        }
        return workRecordMapper.selectList(new LambdaQueryWrapper<WorkRecord>().eq(WorkRecord::getUserId, user.getId()));
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        SysUser user = getCurrentUser();
        List<WorkRecord> records;
        if ("ADMIN".equals(user.getRole())) {
            records = workRecordMapper.selectList(null);
        } else {
            records = workRecordMapper.selectList(new LambdaQueryWrapper<WorkRecord>().eq(WorkRecord::getUserId, user.getId()));
        }
        
        // 今日总工时
        double todayHours = records.stream()
            .filter(r -> r.getCreateTime() != null && r.getCreateTime().toLocalDate().isEqual(LocalDate.now()))
            .mapToDouble(WorkRecord::getHours)
            .sum();
            
        // 参与项目数
        long projectCount = records.stream()
            .map(WorkRecord::getProject)
            .filter(p -> p != null && !p.isEmpty())
            .distinct()
            .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("todayHours", todayHours);
        stats.put("projectCount", projectCount);
        return stats;
    }

    @PostMapping
    public WorkRecord createRecord(@Valid @RequestBody WorkRecord record) {
        SysUser user = getCurrentUser();
        record.setUserId(user.getId());
        record.setUserName(user.getUsername());
        if (record.getCreateTime() == null) {
            record.setCreateTime(LocalDateTime.now());
        }
        workRecordMapper.insert(record);
        return record;
    }

    @DeleteMapping("/{id}")
    public String deleteRecord(@PathVariable Long id) {
        SysUser user = getCurrentUser();
        WorkRecord record = workRecordMapper.selectById(id);
        if (record != null && ("ADMIN".equals(user.getRole()) || user.getId().equals(record.getUserId()))) {
            workRecordMapper.deleteById(id);
            return "SUCCESS";
        }
        throw new RuntimeException("Unauthorized to delete this record");
    }
}
