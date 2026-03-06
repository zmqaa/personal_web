-- 为 personal_web_demo 补充观影历史假数据 (2026年1月和2月)
-- 每天大约 1-3 集，模拟真实的追番频率

DELIMITER //

CREATE PROCEDURE PopulateWatchHistory()
BEGIN
    DECLARE counter INT DEFAULT 0;
    DECLARE day_offset INT DEFAULT 0;
    DECLARE episodes_today INT;
    DECLARE anime_idx INT;
    DECLARE current_date_val DATE;
    DECLARE anime_id_val INT;
    DECLARE anime_title_val VARCHAR(255);
    
    -- 清空演示库的历史记录，准备注入更饱满的数据
    TRUNCATE TABLE personal_web_demo.watch_history;

    -- 从 2026-01-01 到今天 (2026-02-11)
    WHILE day_offset <= 42 DO
        SET current_date_val = DATE_ADD('2026-01-01', INTERVAL day_offset DAY);
        
        -- 随机决定今天看几集 (0-3集)
        SET episodes_today = FLOOR(RAND() * 4);
        
        IF episodes_today > 0 THEN
            SET counter = 1;
            WHILE counter <= episodes_today DO
                -- 随机挑选一个动漫 (从之前查到的 ID 中选，这里写死几个常见的演示)
                SET anime_idx = FLOOR(1 + RAND() * 5);
                
                CASE anime_idx
                    WHEN 1 THEN BEGIN SET anime_id_val = 10; SET anime_title_val = '擅长捉弄的高木同学'; END;
                    WHEN 2 THEN BEGIN SET anime_id_val = 11; SET anime_title_val = '黑社会的超能力女儿'; END;
                    WHEN 3 THEN BEGIN SET anime_id_val = 5;  SET anime_title_val = 'A频道'; END;
                    WHEN 4 THEN BEGIN SET anime_id_val = 6;  SET anime_title_val = '悠悠式'; END;
                    WHEN 5 THEN BEGIN SET anime_id_val = 18; SET anime_title_val = '愚蠢天使与恶魔共舞'; END;
                END CASE;
                
                INSERT INTO personal_web_demo.watch_history (animeId, animeTitle, episode, watchedAt)
                VALUES (anime_id_val, anime_title_val, FLOOR(1 + RAND() * 12), TIMESTAMP(current_date_val, SEC_TO_TIME(FLOOR(RAND()*86400))));
                
                SET counter = counter + 1;
            END WHILE;
        END IF;
        
        SET day_offset = day_offset + 1;
    END WHILE;
END //

DELIMITER ;

CALL PopulateWatchHistory();
DROP PROCEDURE PopulateWatchHistory;
